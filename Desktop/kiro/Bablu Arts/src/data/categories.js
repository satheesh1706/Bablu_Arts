/**
 * @file categories.js
 * @description Data shape constants, category lists, and field limits for Bablu Shop.
 *
 * Requirements: 8.1, 8.4, 8.5, 8.6, 8.7
 */

// ---------------------------------------------------------------------------
// Section types
// ---------------------------------------------------------------------------

/**
 * Valid section identifiers used throughout the application.
 * @type {{ ARTS: string, GIFTS: string }}
 */
export const SECTION_TYPES = Object.freeze({
  ARTS: "arts",
  GIFTS: "gifts",
});

// ---------------------------------------------------------------------------
// Category lists
// ---------------------------------------------------------------------------

/**
 * Ordered list of valid product categories for the Arts & Stickering section.
 * @type {readonly string[]}
 */
export const ARTS_CATEGORIES = Object.freeze([
  "Banner Printing - Normal Banner",
  "Banner Printing - High-Quality Banner",
  "Lighting Boards",
  "Number Plates",
  "Stickering",
  "Backlit Boards",
]);

/**
 * Ordered list of valid product categories for the Gifts section.
 * @type {readonly string[]}
 */
export const GIFTS_CATEGORIES = Object.freeze([
  "Toys",
  "Key Chains",
  "Photo Frames",
  "Gifts",
  "Wall Clocks",
  "Mug Printing",
  "T-Shirt Printing",
  "Wedding Cards",
]);

// ---------------------------------------------------------------------------
// Sort fields
// ---------------------------------------------------------------------------

/**
 * Valid values for the `sortBy` field of FilterOptions.
 * @type {{ NAME: string, PRICE_ASC: string, PRICE_DESC: string, DISCOUNT: string }}
 */
export const SORT_FIELDS = Object.freeze({
  NAME: "name",
  PRICE_ASC: "price_asc",
  PRICE_DESC: "price_desc",
  DISCOUNT: "discount",
});

// ---------------------------------------------------------------------------
// Field length / size limits
// ---------------------------------------------------------------------------

/** Maximum number of characters allowed in a product name. */
export const MAX_NAME_LENGTH = 120;

/** Maximum number of characters allowed in a product description. */
export const MAX_DESC_LENGTH = 1000;

/** Maximum size (in bytes) allowed for an uploaded product image — 2 MB. */
export const MAX_IMAGE_BYTES = 2_097_152; // 2 * 1024 * 1024
