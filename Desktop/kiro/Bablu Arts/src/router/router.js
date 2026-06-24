/**
 * @file router.js
 * @description Client-side hash-based router for Bablu Shop.
 *
 * Uses `window.location.hash` for routing so the app works correctly on any
 * static host without server-side rewrite rules (e.g. `#/bablu-arts`).
 *
 * Public API
 * ----------
 * - `ROUTES`                  — named route path constants
 * - `navigate(path)`          — programmatically change the current route
 * - `getCurrentRoute()`       — returns the parsed route object for the current URL
 * - `onRouteChange(handler)`  — register a callback invoked on every route change;
 *                               returns an unsubscribe function
 * - `initRouter()`            — wire the hashchange listener and fire the initial route;
 *                               call once from main.js
 *
 * Route protection
 * ----------------
 * All `/admin/*` paths (except `/admin/login` itself) require a valid session.
 * If `isAuthenticated()` returns `false`, the router silently redirects to
 * `/admin/login` before notifying handlers.  When the session has expired
 * (session record exists but `expiresAt` is in the past) `logout()` is called
 * first and the session-expired flag is embedded in the redirect URL so the
 * LoginPage can display an appropriate message.
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 12.2
 */

import { isAuthenticated, getSession, logout } from "../auth/authGuard.js";

// ---------------------------------------------------------------------------
// Route constants
// ---------------------------------------------------------------------------

/**
 * Named route paths used throughout the application.
 *
 * @example
 * import { ROUTES } from './router.js';
 * navigate(ROUTES.ADMIN_DASHBOARD);
 */
export const ROUTES = {
  HOME: "/",
  ARTS: "/bablu-arts",
  GIFTS: "/bablu-gifts",
  PRODUCT: "/product/:id",
  ADMIN_LOGIN: "/admin/login",
  ADMIN_DASHBOARD: "/admin/dashboard",
};

/**
 * Route definitions used to match a raw path string to a named route and
 * extract dynamic segments (e.g. `:id`).
 *
 * @type {Array<{ pattern: RegExp, name: string, paramNames: string[] }>}
 */
const ROUTE_DEFINITIONS = [
  { pattern: /^\/$/, name: "home", paramNames: [] },
  { pattern: /^\/bablu-arts$/, name: "bablu-arts", paramNames: [] },
  { pattern: /^\/bablu-gifts$/, name: "bablu-gifts", paramNames: [] },
  { pattern: /^\/product\/([^/]+)$/, name: "product-detail", paramNames: ["id"] },
  { pattern: /^\/admin\/login$/, name: "admin-login", paramNames: [] },
  { pattern: /^\/admin\/dashboard$/, name: "admin-dashboard", paramNames: [] },
  // Catch-all for unknown /admin/* sub-routes — still guarded
  { pattern: /^\/admin\/(.+)$/, name: "admin-unknown", paramNames: ["subpath"] },
];

// ---------------------------------------------------------------------------
// Internal state
// ---------------------------------------------------------------------------

/** @type {Array<(route: Route) => void>} */
const _handlers = [];

/** Tracks whether the router has been initialised to prevent double-wiring. */
let _initialised = false;

// ---------------------------------------------------------------------------
// Types (JSDoc)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} Route
 * @property {string} path                   - Raw path string, e.g. "/bablu-arts"
 * @property {string} name                   - Matched route name, e.g. "bablu-arts"
 * @property {Record<string, string>} params - Dynamic segments, e.g. { id: "abc" }
 * @property {Record<string, string>} query  - Parsed query-string params
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extract the path from the current `window.location.hash`.
 *
 * Hash routing strips the leading `#`.  Falls back to `"/"` when the hash is
 * empty or only `#`.
 *
 * @returns {string} Normalised path string starting with `/`.
 */
function _getRawPath() {
  const hash = window.location.hash; // e.g. "" | "#" | "#/" | "#/bablu-arts?foo=bar"
  if (!hash || hash === "#" || hash === "#/") return "/";

  // Strip the leading "#"
  const withoutHash = hash.slice(1);

  // Separate path from query string
  const qIndex = withoutHash.indexOf("?");
  const pathPart = qIndex === -1 ? withoutHash : withoutHash.slice(0, qIndex);

  // Ensure the path starts with "/"
  return pathPart.startsWith("/") ? pathPart : "/" + pathPart;
}

/**
 * Parse a `key=value&...` query string into a plain object.
 *
 * @param {string} search - Query string without the leading `?`.
 * @returns {Record<string, string>}
 */
function _parseQuery(search) {
  if (!search) return {};
  try {
    return Object.fromEntries(new URLSearchParams(search));
  } catch {
    return {};
  }
}

/**
 * Extract the query string portion from the current hash URL.
 *
 * @returns {string} Query string without leading `?`, or empty string.
 */
function _getRawQuery() {
  const hash = window.location.hash;
  if (!hash) return "";
  const withoutHash = hash.slice(1);
  const qIndex = withoutHash.indexOf("?");
  return qIndex === -1 ? "" : withoutHash.slice(qIndex + 1);
}

/**
 * Match a path string against the route definitions and return the resolved
 * route name and extracted params.
 *
 * @param {string} path
 * @returns {{ name: string, params: Record<string, string> }}
 */
function _matchRoute(path) {
  for (const def of ROUTE_DEFINITIONS) {
    const match = path.match(def.pattern);
    if (match) {
      /** @type {Record<string, string>} */
      const params = {};
      def.paramNames.forEach((paramName, i) => {
        params[paramName] = match[i + 1] ?? "";
      });
      return { name: def.name, params };
    }
  }
  // Unknown route — treat as not-found
  return { name: "not-found", params: {} };
}

/**
 * Check whether the given path requires authentication.
 *
 * All `/admin/*` routes are protected except `/admin/login`.
 *
 * @param {string} path
 * @returns {boolean}
 */
function _isAdminRoute(path) {
  return path.startsWith("/admin/") && path !== ROUTES.ADMIN_LOGIN;
}

/**
 * Determine whether the current session is expired (record exists but time
 * has passed).  This is distinct from "no session at all" so the LoginPage
 * can show a different message.
 *
 * @returns {boolean}
 */
function _isSessionExpired() {
  const session = getSession();
  if (!session) return false;
  try {
    return Date.now() >= new Date(session.expiresAt).getTime();
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Core logic
// ---------------------------------------------------------------------------

/**
 * Guard an admin path.
 *
 * - If authenticated → do nothing, return `null`.
 * - If session is expired → call `logout()`, redirect to `/admin/login` with
 *   `?expired=1`, return the redirect path.
 * - If no session at all → redirect to `/admin/login`, return the redirect path.
 *
 * Requirements: 1.4, 12.1, 12.2
 *
 * @param {string} path
 * @returns {string | null} Redirect target, or `null` when no redirect needed.
 */
function _guardAdminPath(path) {
  if (!_isAdminRoute(path)) return null;

  if (isAuthenticated()) return null;

  // Distinguish expired session from no session for the LoginPage message
  if (_isSessionExpired()) {
    logout();
    return ROUTES.ADMIN_LOGIN + "?expired=1";
  }

  // No session at all
  return ROUTES.ADMIN_LOGIN;
}

/**
 * Build a fully resolved {@link Route} from the current hash URL, applying
 * the admin guard first.  If the guard triggers a redirect the hash is
 * updated to the redirect target and the redirect Route is returned instead.
 *
 * @returns {Route}
 */
function _resolveCurrentRoute() {
  const path = _getRawPath();
  const queryStr = _getRawQuery();

  // Admin guard — may mutate window.location.hash and return a different path
  const redirect = _guardAdminPath(path);
  if (redirect !== null) {
    // Replace the hash so the protected URL is not left in history
    window.location.replace(
      window.location.pathname + window.location.search + "#" + redirect
    );
    const redirectPath = redirect.split("?")[0];
    const redirectQuery = redirect.includes("?") ? redirect.split("?")[1] : "";
    const { name, params } = _matchRoute(redirectPath);
    return { path: redirectPath, name, params, query: _parseQuery(redirectQuery) };
  }

  const { name, params } = _matchRoute(path);
  return { path, name, params, query: _parseQuery(queryStr) };
}

/**
 * Invoke all registered route-change handlers with the resolved route.
 *
 * @param {Route} route
 */
function _notifyHandlers(route) {
  _handlers.forEach((handler) => {
    try {
      handler(route);
    } catch (err) {
      console.error("[Router] Handler threw an error:", err);
    }
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Navigate to a new path by updating `window.location.hash`.
 *
 * Supports both bare paths (`/bablu-arts`) and full hash-prefixed strings
 * (`#/bablu-arts`).  Does nothing when the target path is already the current
 * path (avoids redundant hashchange events on same-route navigations, unless a
 * query string changes the effective target).
 *
 * Requirements: 1.6
 *
 * @param {string} path - Target path, e.g. `"/admin/dashboard"`.
 * @returns {void}
 */
export function navigate(path) {
  // Normalise: strip a leading "#" if the caller passed a full hash string
  const normalised = path.startsWith("#") ? path.slice(1) : path;

  // Ensure path starts with "/"
  const target = normalised.startsWith("/") ? normalised : "/" + normalised;

  // Avoid a no-op navigation that would still fire hashchange (skip for paths
  // with query strings since the query may have changed)
  const currentPath = _getRawPath();
  if (target === currentPath && !target.includes("?")) return;

  window.location.hash = target;
}

/**
 * Return the parsed {@link Route} for the current URL.
 *
 * The admin guard is applied on every call, so a route object returned here
 * always reflects the guard decision.
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 *
 * @returns {Route}
 */
export function getCurrentRoute() {
  return _resolveCurrentRoute();
}

/**
 * Register a handler to be called whenever the route changes.
 *
 * The handler receives a {@link Route} object.  Multiple handlers may be
 * registered; they are called in registration order.
 *
 * Requirements: 1.5
 *
 * @param {(route: Route) => void} handler
 * @returns {() => void} Unsubscribe function — call it to remove the handler.
 */
export function onRouteChange(handler) {
  if (typeof handler !== "function") {
    throw new TypeError("[Router] onRouteChange expects a function");
  }
  _handlers.push(handler);

  // Return an unsubscribe function for convenient cleanup
  return function unsubscribe() {
    const index = _handlers.indexOf(handler);
    if (index !== -1) _handlers.splice(index, 1);
  };
}

// ---------------------------------------------------------------------------
// Event wiring
// ---------------------------------------------------------------------------

/**
 * Internal handler for the browser `hashchange` event.
 *
 * Resolves the new route (including the admin guard) and notifies all
 * registered handlers.
 */
function _onHashChange() {
  const route = _resolveCurrentRoute();
  _notifyHandlers(route);
}

/**
 * Initialise the router.
 *
 * Call this **once** from `main.js` after registering your route handlers.
 * It wires the `hashchange` event listener and immediately resolves and
 * dispatches the route matching the current URL (so the correct page is
 * rendered on the initial load without waiting for a navigation event).
 *
 * Calling `initRouter()` more than once is safe — subsequent calls are
 * no-ops.
 *
 * Requirements: 1.1, 1.5
 *
 * @returns {void}
 */
export function initRouter() {
  if (_initialised) return;
  _initialised = true;

  // Wire the hashchange event.
  window.addEventListener("hashchange", _onHashChange);

  // Also handle popstate so history.back() / history.forward() work correctly.
  window.addEventListener("popstate", _onHashChange);

  // Fire the initial route immediately if the DOM is already ready, otherwise
  // wait for DOMContentLoaded so components can safely manipulate the DOM.
  if (
    document.readyState === "interactive" ||
    document.readyState === "complete"
  ) {
    const route = _resolveCurrentRoute();
    _notifyHandlers(route);
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      const route = _resolveCurrentRoute();
      _notifyHandlers(route);
    });
  }
}
