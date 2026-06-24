/**
 * @file uuid.js
 * @description UUID generation utility for Bablu Shop.
 *
 * Requirements: 8.1, 8.8
 */

/**
 * Generate a RFC 4122-compliant UUID v4 string.
 *
 * Prefers the native `crypto.randomUUID()` API (available in modern browsers and
 * Node 14.17+). Falls back to a manual implementation using `crypto.getRandomValues`
 * for environments that have the Web Crypto API but not `randomUUID` (e.g. older
 * browsers over HTTP, some WebViews).
 *
 * @returns {string} A UUID v4 string in the form `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`.
 */
export function generateUUID() {
  // Prefer the built-in, spec-compliant implementation.
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  // Fallback: manually build a v4 UUID using crypto.getRandomValues.
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    // Set version bits to 0100 (version 4).
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    // Set variant bits to 10xx (RFC 4122 variant).
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return (
      hex.slice(0, 8) +
      "-" +
      hex.slice(8, 12) +
      "-" +
      hex.slice(12, 16) +
      "-" +
      hex.slice(16, 20) +
      "-" +
      hex.slice(20, 32)
    );
  }

  // Last-resort fallback using Math.random (not cryptographically secure).
  // This should not be reached in any modern browser context.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
