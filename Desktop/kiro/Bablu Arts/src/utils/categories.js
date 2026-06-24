/**
 * @file categories.js
 * @description Category and section validation utilities for Bablu Shop.
 *
 * Requirements: 8.6, 9.8
 */

import {
  SECTION_TYPES,
  ARTS_CATEGORIES,
  GIFTS_CATEGORIES,
} from "../data/categories.js";

/**
 * Returns `true` if `section` is a valid SectionType ("arts" or "gifts").
 *
 * @param {*} section - Value to test.
 * @returns {boolean}
 */
export function isValidSection(section) {
  return section === SECTION_TYPES.ARTS || section === SECTION_TYPES.GIFTS;
}

/**
 * Returns `true` if `category` is a member of the allowed category list for
 * the given `section`. Comparison is case-sensitive.
 *
 * @param {string} section  - A valid SectionType ("arts" or "gifts").
 * @param {string} category - The category string to validate.
 * @returns {boolean}
 */
export function isValidCategory(section, category) {
  if (section === SECTION_TYPES.ARTS) {
    return ARTS_CATEGORIES.includes(category);
  }

  if (section === SECTION_TYPES.GIFTS) {
    return GIFTS_CATEGORIES.includes(category);
  }

  // Unknown section — no categories are valid.
  return false;
}
