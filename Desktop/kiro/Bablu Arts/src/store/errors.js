/**
 * @file errors.js
 * @description Custom error classes for Bablu Shop data store.
 *
 * Requirements: 8.2, 15.1
 */

/**
 * Thrown when product form data fails validation.
 *
 * @property {string[]} errors - Array of human-readable validation error messages.
 */
export class ValidationError extends Error {
  /**
   * @param {string[]} errors - One or more validation error messages.
   */
  constructor(errors) {
    super(errors.join("; "));
    this.name = "ValidationError";
    this.errors = errors;
  }
}

/**
 * Thrown when a requested product cannot be found in the data store.
 */
export class NotFoundError extends Error {
  /**
   * @param {string} message - Human-readable description of what was not found.
   */
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
  }
}
