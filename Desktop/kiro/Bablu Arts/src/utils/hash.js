/**
 * @file hash.js
 * @description Credential hashing utility for Bablu Shop.
 *
 * Uses the Web Crypto API (`crypto.subtle`) so that admin credentials are
 * never compared or stored as plaintext.
 *
 * Requirements: 11.4, 11.5
 */

/**
 * Hash a username/password pair using SHA-256 and return the hex digest.
 *
 * The two values are concatenated with a colon separator before hashing so that
 * ("admin", "pass") and ("adminpass", "") produce different digests.
 *
 * @param {string} username - The admin username.
 * @param {string} password - The admin password.
 * @returns {Promise<string>} Resolves to a 64-character lowercase hex string.
 * @throws {Error} If `crypto.subtle` is not available in the current environment.
 */
export async function hashCredentials(username, password) {
  if (
    typeof crypto === "undefined" ||
    typeof crypto.subtle === "undefined"
  ) {
    throw new Error(
      "crypto.subtle is not available. A secure context (HTTPS) is required."
    );
  }

  // Encode the combined credential string to a UTF-8 byte array.
  const encoder = new TextEncoder();
  const data = encoder.encode(`${username}:${password}`);

  // Compute the SHA-256 digest.
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  // Convert the ArrayBuffer to a lowercase hex string.
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hexDigest = hashArray
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return hexDigest;
}
