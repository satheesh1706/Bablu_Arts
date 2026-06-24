/**
 * @file LoginPage.js
 * @description Admin login page component for Bablu Shop.
 *
 * Renders the username/password login form. Handles three states:
 *  - Normal login (no message)
 *  - Session-expired redirect (query.expired === '1') — shows warning banner
 *  - Login failure — shows "Invalid username or password" inline error
 *
 * Requirements: 11.1, 11.2, 11.3, 12.2
 */

import { login } from "../../auth/authGuard.js";
import { navigate, ROUTES } from "../../router/router.js";

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Create the session-expired banner element.
 *
 * @returns {HTMLElement}
 */
function _createExpiredBanner() {
  const banner = document.createElement("div");
  banner.setAttribute("role", "alert");
  banner.className =
    "mb-4 rounded-md bg-yellow-50 border border-yellow-300 px-4 py-3 text-sm text-yellow-800 flex items-start gap-2";
  banner.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
    </svg>
    <span>Session expired. Please log in again.</span>
  `;
  return banner;
}

/**
 * Create an inline error element for login failure.
 *
 * @param {string} message
 * @returns {HTMLElement}
 */
function _createErrorMsg(message) {
  const el = document.createElement("p");
  el.setAttribute("role", "alert");
  el.className = "mt-2 text-sm text-red-600";
  el.textContent = message;
  return el;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Render the admin login page into `container`.
 *
 * @param {HTMLElement} container - Root element to mount the login page into.
 * @param {Record<string, string>} [query={}] - Parsed query params from the router.
 *   When `query.expired === '1'` a session-expired warning banner is shown.
 * @returns {void}
 *
 * Requirements: 11.1, 11.2, 11.3, 12.2
 */
export function renderLoginPage(container, query = {}) {
  const sessionExpired = query.expired === "1";

  // -------------------------------------------------------------------------
  // Build the card wrapper
  // -------------------------------------------------------------------------
  container.innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div class="w-full max-w-sm bg-white rounded-xl shadow-md p-8">
        <h1 class="text-2xl font-bold text-gray-900 mb-2 text-center">Admin Login</h1>
        <p class="text-sm text-gray-500 text-center mb-6">Bablu Shop — restricted area</p>

        <div id="login-banners"></div>

        <form id="admin-login-form" novalidate>
          <div class="mb-4">
            <label for="admin-username" class="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autocomplete="username"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition"
              placeholder="admin"
            />
            <div id="username-error"></div>
          </div>

          <div class="mb-6">
            <label for="admin-password" class="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autocomplete="current-password"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition"
              placeholder="••••••••"
            />
            <div id="password-error"></div>
          </div>

          <div id="login-error"></div>

          <button
            id="login-submit"
            type="submit"
            class="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  `;

  // -------------------------------------------------------------------------
  // Inject session-expired banner if needed  (Requirement 12.2)
  // -------------------------------------------------------------------------
  if (sessionExpired) {
    const bannersEl = container.querySelector("#login-banners");
    bannersEl.appendChild(_createExpiredBanner());
  }

  // -------------------------------------------------------------------------
  // Form submit handler
  // -------------------------------------------------------------------------
  const form = container.querySelector("#admin-login-form");
  const usernameInput = container.querySelector("#admin-username");
  const passwordInput = container.querySelector("#admin-password");
  const usernameErrorEl = container.querySelector("#username-error");
  const passwordErrorEl = container.querySelector("#password-error");
  const loginErrorEl = container.querySelector("#login-error");
  const submitBtn = container.querySelector("#login-submit");

  /**
   * Clear all inline error messages and invalid field highlights.
   */
  function _clearErrors() {
    usernameErrorEl.innerHTML = "";
    passwordErrorEl.innerHTML = "";
    loginErrorEl.innerHTML = "";
    usernameInput.classList.remove("border-red-500", "focus:ring-red-500", "focus:border-red-500");
    passwordInput.classList.remove("border-red-500", "focus:ring-red-500", "focus:border-red-500");
  }

  /**
   * Mark an input as invalid and display its error message.
   *
   * @param {HTMLInputElement} inputEl
   * @param {HTMLElement} errorEl
   * @param {string} message
   */
  function _showFieldError(inputEl, errorEl, message) {
    inputEl.classList.add("border-red-500", "focus:ring-red-500", "focus:border-red-500");
    errorEl.appendChild(_createErrorMsg(message));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    _clearErrors();

    const username = usernameInput.value;
    const password = passwordInput.value;

    // -----------------------------------------------------------------------
    // Client-side empty-field validation  (Requirement 11.3)
    // -----------------------------------------------------------------------
    let hasFieldError = false;

    if (!username || username.trim() === "") {
      _showFieldError(usernameInput, usernameErrorEl, "Username is required");
      hasFieldError = true;
    }

    if (!password || password.trim() === "") {
      _showFieldError(passwordInput, passwordErrorEl, "Password is required");
      hasFieldError = true;
    }

    if (hasFieldError) return;

    // -----------------------------------------------------------------------
    // Credential check  (Requirements 11.1, 11.2)
    // -----------------------------------------------------------------------
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in…";

    try {
      const result = await login(username, password);

      if (result.success) {
        // Navigate to dashboard on success  (Requirement 11.1)
        navigate(ROUTES.ADMIN_DASHBOARD);
      } else {
        // Display error without indicating which field is wrong  (Requirement 11.2)
        loginErrorEl.appendChild(_createErrorMsg(result.error || "Invalid username or password"));
      }
    } catch (err) {
      loginErrorEl.appendChild(_createErrorMsg("An unexpected error occurred. Please try again."));
      console.error("[LoginPage] Login error:", err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign in";
    }
  });
}
