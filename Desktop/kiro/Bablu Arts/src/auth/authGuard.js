/**
 * @file authGuard.js
 * @description Authentication guard for Bablu Shop admin panel.
 *
 * Implements Algorithm 6: Admin Login from the design document.
 * Credentials are never stored in plaintext — only a SHA-256 hash of
 * "username:password" is compared at runtime.
 *
 * Session is stored in localStorage under `bablu_admin_session` and expires
 * after 8 hours.
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 12.1, 12.3, 12.4
 */

import { hashCredentials } from "../utils/hash.js";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** localStorage key for the admin session object. */
export const SESSION_KEY = "bablu_admin_session";

/** Session duration in milliseconds (8 hours). */
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

/**
 * SHA-256 hex digest of "admin:bablu2024".
 *
 * Computed offline via:
 *   node -e "const c=require('crypto'); console.log(c.createHash('sha256').update('admin:bablu2024').digest('hex'))"
 *
 * This constant is the authoritative credential check — no plaintext
 * credentials are stored or compared anywhere in the application.
 */
const ADMIN_CREDENTIAL_HASH =
  "d356c27920fd59e8c43d8e9cd2a058f2544eedc8130383ba61ffa32ec519399d";

// ---------------------------------------------------------------------------
// Custom error class
// ---------------------------------------------------------------------------

/**
 * Thrown when an admin operation is attempted without a valid session.
 *
 * @example
 * if (!isAuthenticated()) throw new AuthError("Not authenticated");
 */
export class AuthError extends Error {
  /**
   * @param {string} [message] - Human-readable reason for the auth failure.
   */
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthError";
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Generate a cryptographically random 32-byte session token as a hex string.
 *
 * Uses `crypto.getRandomValues` as required by the spec (Algorithm 6).
 *
 * @returns {string} 64-character lowercase hex string.
 */
function generateSessionToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Attempt to log in with the supplied credentials.
 *
 * Implements Algorithm 6 from the design document:
 *  1. Reject empty username or password immediately.
 *  2. Hash the supplied credentials and compare against `ADMIN_CREDENTIAL_HASH`.
 *  3. On match, generate a session token, compute an 8-hour expiry, store the
 *     session in localStorage, and return a success result.
 *  4. On mismatch, return a failure result without touching localStorage.
 *
 * Requirements: 11.1, 11.2, 11.4, 11.5, 11.6
 *
 * @param {string} username - Admin username (whitespace-trimmed before check).
 * @param {string} password - Admin password (whitespace-trimmed before check).
 * @returns {Promise<{success: true, token: string, expiresAt: string}
 *                 | {success: false, error: string}>}
 */
export async function login(username, password) {
  // Step 1 — reject blank credentials early.
  if (!username || username.trim() === "" || !password || password.trim() === "") {
    return { success: false, error: "Username and password are required" };
  }

  // Step 2 — hash and compare.
  let inputHash;
  try {
    inputHash = await hashCredentials(username, password);
  } catch (err) {
    return { success: false, error: "Credential hashing failed: " + err.message };
  }

  if (inputHash !== ADMIN_CREDENTIAL_HASH) {
    return { success: false, error: "Invalid username or password" };
  }

  // Step 3 — build and store the session.
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

  /** @type {{ token: string, expiresAt: string, adminUsername: string }} */
  const session = {
    token,
    expiresAt,
    adminUsername: username.trim(),
  };

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (err) {
    // localStorage unavailable (private browsing, quota, etc.)
    console.warn("[AuthGuard] Could not persist session to localStorage:", err);
  }

  return { success: true, token, expiresAt };
}

/**
 * Destroy the current admin session.
 *
 * Removes the session entry from localStorage so the next call to
 * `isAuthenticated()` returns `false`.
 *
 * Requirements: 12.3
 *
 * @returns {void}
 */
export function logout() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (err) {
    console.warn("[AuthGuard] Could not remove session from localStorage:", err);
  }
}

/**
 * Return `true` if a valid, non-expired session exists in localStorage.
 *
 * A session is considered valid when:
 *  - The `bablu_admin_session` key is present and parseable.
 *  - `Date.now() < new Date(session.expiresAt).getTime()`.
 *
 * Requirements: 11.3, 12.1, 12.4
 *
 * @returns {boolean}
 */
export function isAuthenticated() {
  const session = getSession();
  if (session === null) return false;

  try {
    return Date.now() < new Date(session.expiresAt).getTime();
  } catch {
    return false;
  }
}

/**
 * Return the parsed session object from localStorage, or `null` if no
 * session exists or the stored value cannot be parsed.
 *
 * Requirements: 11.3
 *
 * @returns {{ token: string, expiresAt: string, adminUsername: string } | null}
 */
export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw === null) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
