/**
 * @file time.js
 * @description Time utility for Bablu Shop.
 *
 * Requirements: 8.1
 */

/**
 * Return the current date and time as an ISO 8601 string.
 *
 * Example output: `"2024-11-15T10:30:00.000Z"`
 *
 * @returns {string} The current UTC timestamp in ISO 8601 format.
 */
export function nowISO() {
  return new Date().toISOString();
}
