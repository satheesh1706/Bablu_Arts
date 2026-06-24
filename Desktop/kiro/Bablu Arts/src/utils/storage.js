/**
 * @file storage.js
 * @description Storage availability detection and global error banner utilities.
 *
 * Provides three helpers:
 *   - isStorageAvailable()   — probes localStorage, returns boolean
 *   - showStorageBanner(msg) — inserts an idempotent dismissible warning banner
 *   - initStorageMonitor()   — wires both of the above on app init
 *
 * Requirements: 7.4, 17.3
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default banner message when localStorage is unavailable. */
export const DEFAULT_STORAGE_MESSAGE =
  "Your browser doesn't support local storage. Some features may not work.";

/** DOM id for the storage warning banner element. */
const BANNER_ID = "storage-banner";

// ---------------------------------------------------------------------------
// 1. isStorageAvailable
// ---------------------------------------------------------------------------

/**
 * Test whether localStorage is usable in the current browser context.
 *
 * Writes a probe key, reads it back, then removes it.  Any thrown exception
 * (SecurityError in private mode, QuotaExceededError, etc.) causes the
 * function to return `false`.
 *
 * Requirement 7.4 — used to detect unavailability before any read/write.
 *
 * @returns {boolean} `true` when localStorage is readable and writable.
 */
export function isStorageAvailable() {
  try {
    const probe = "__bablu_storage_probe__";
    localStorage.setItem(probe, "1");
    const read = localStorage.getItem(probe);
    localStorage.removeItem(probe);
    return read === "1";
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// 2. showStorageBanner
// ---------------------------------------------------------------------------

/**
 * Insert a dismissible warning banner at the very top of the page.
 *
 * Idempotent — repeated calls while the banner already exists are no-ops.
 * Checks `document.getElementById('storage-banner')` before inserting.
 *
 * Insertion order:
 *   1. Prepend to `#app` div if it exists.
 *   2. Otherwise `insertBefore` the first child of `document.body`.
 *
 * Tailwind classes applied to the banner wrapper:
 *   bg-yellow-100 border-b border-yellow-400 text-yellow-800
 *   px-4 py-2 text-sm text-center flex items-center justify-center gap-2
 *
 * A close (×) button is appended; clicking it removes the banner from the DOM.
 *
 * Requirements: 7.4, 17.3
 *
 * @param {string} [message] - Custom message; defaults to DEFAULT_STORAGE_MESSAGE.
 */
export function showStorageBanner(message = DEFAULT_STORAGE_MESSAGE) {
  // Idempotency guard — never insert a duplicate banner.
  if (document.getElementById(BANNER_ID)) {
    return;
  }

  // Create the banner wrapper.
  const banner = document.createElement("div");
  banner.id = BANNER_ID;
  banner.setAttribute("role", "alert");
  banner.className =
    "bg-yellow-100 border-b border-yellow-400 text-yellow-800 px-4 py-2 text-sm text-center flex items-center justify-center gap-2";

  // Message text.
  const msgSpan = document.createElement("span");
  msgSpan.textContent = message;

  // Dismiss button.
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Dismiss storage warning");
  closeBtn.className =
    "ml-4 text-yellow-800 hover:text-yellow-900 font-bold leading-none shrink-0";
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", () => {
    banner.remove();
  });

  banner.appendChild(msgSpan);
  banner.appendChild(closeBtn);

  // Insert as the first element in #app, or as the first child of body.
  const appRoot = document.getElementById("app");
  if (appRoot) {
    appRoot.prepend(banner);
  } else if (document.body) {
    document.body.insertBefore(banner, document.body.firstChild);
  }
}

// ---------------------------------------------------------------------------
// 3. initStorageMonitor
// ---------------------------------------------------------------------------

/**
 * Initialise the storage monitor.  Call once during app startup.
 *
 * Behaviour:
 *   1. Immediately checks `isStorageAvailable()`.  When `false`, calls
 *      `showStorageBanner()` right away (covers the "app init" path in
 *      Requirements 7.4 and 17.3).
 *   2. Registers a `storage-unavailable` CustomEvent listener on `window`.
 *      This event is dispatched by `dataStore.js` on quota-exceeded or
 *      write-blocked failures.  When received, `showStorageBanner()` is
 *      called (idempotent, so safe to call multiple times).
 *
 * Requirements: 7.4, 17.3
 */
export function initStorageMonitor() {
  // Check immediately on app init.
  if (!isStorageAvailable()) {
    showStorageBanner();
  }

  // Listen for deferred storage failures (e.g. quota exceeded on write).
  window.addEventListener("storage-unavailable", () => {
    showStorageBanner();
  });
}
