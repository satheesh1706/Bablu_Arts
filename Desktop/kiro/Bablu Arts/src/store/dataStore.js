/**
 * @file dataStore.js
 * @description Central data access layer for Bablu Shop.
 *
 * Reads and writes all product data to localStorage under the key
 * `bablu_shop_products`.  On first load (key absent), seeds from the
 * bundled `/data/products.json` asset.  If localStorage is unavailable
 * (private-browsing restrictions, quota exceeded, etc.) the store falls
 * back to an in-memory array and dispatches a `storage-unavailable`
 * CustomEvent on `window`.
 *
 * This file is intentionally structured so that later tasks can append
 * addProduct, updateProduct, deleteProduct, searchProducts,
 * exportData, and importData without needing to refactor the core.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

import { applyFilters } from "./searchFilter.js";
import { validateProductForm } from "./validation.js";
import { ValidationError, NotFoundError } from "./errors.js";
import { generateUUID } from "../utils/uuid.js";
import { nowISO } from "../utils/time.js";
import { encodeImageToBase64 } from "../utils/image.js";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** localStorage key used to persist the full product array. */
export const STORAGE_KEY = "bablu_shop_products";

/** URL of the bundled seed data file served by Vite from /public. */
const SEED_URL = "/data/products.json";

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------

/**
 * Module-level cache so that repeated calls to `loadAllProducts` or
 * `getProduct` do not incur repeated localStorage reads once the data
 * has been loaded for the first time in the current page session.
 *
 * @type {Array<Object> | null}  null means "not yet loaded"
 */
let _products = null;

// ---------------------------------------------------------------------------
// localStorage availability helpers
// ---------------------------------------------------------------------------

/**
 * Test whether localStorage is usable in the current browser context.
 * Private-mode browsers and certain WebViews may throw on access.
 *
 * @returns {boolean}
 */
function isStorageAvailable() {
  try {
    const probe = "__bablu_probe__";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/**
 * Dispatch a `storage-unavailable` CustomEvent on `window` so that the
 * UI layer can react (e.g. show a banner per Requirement 7.4).
 *
 * @param {string} [detail] - Optional human-readable reason string.
 */
function emitStorageUnavailable(detail = "") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("storage-unavailable", { detail, bubbles: false })
    );
  }
}

// ---------------------------------------------------------------------------
// Core public API
// ---------------------------------------------------------------------------

/**
 * Load all products.
 *
 * 1. If the in-memory cache is already populated, return it immediately.
 * 2. If localStorage contains `bablu_shop_products`, parse and cache it.
 * 3. Otherwise fetch `/data/products.json`, seed localStorage, and cache
 *    the result.
 * 4. If localStorage is unavailable at any point, fall back to in-memory
 *    state and emit `storage-unavailable`.
 *
 * @returns {Promise<Array<Object>>}  Resolves to the full product array.
 */
export async function loadAllProducts() {
  // Return cached data on subsequent calls.
  if (_products !== null) {
    return _products;
  }

  const storageOk = isStorageAvailable();

  if (storageOk) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (raw !== null) {
        // Requirement 7.2 — existing data must not be overwritten.
        _products = JSON.parse(raw);
        return _products;
      }
    } catch (err) {
      // Corrupt JSON in localStorage — treat as missing and re-seed.
      console.warn("[DataStore] Failed to parse localStorage data:", err);
    }
  }

  // localStorage is empty or unavailable — fetch the seed file.
  let seedData;
  try {
    const response = await fetch(SEED_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} fetching ${SEED_URL}`);
    }
    seedData = await response.json();
  } catch (err) {
    console.error("[DataStore] Failed to fetch seed data:", err);
    seedData = [];
  }

  // Requirement 7.1 — persist seed to localStorage on first load.
  if (storageOk) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    } catch (err) {
      // Quota exceeded or write blocked.
      emitStorageUnavailable(String(err));
    }
  } else {
    // localStorage entirely unavailable — emit event and use in-memory only.
    emitStorageUnavailable("localStorage is not available in this context");
  }

  _products = seedData;
  return _products;
}

/**
 * Serialise and persist the supplied product array to localStorage.
 *
 * Requirement 7.3 — called after every successful write operation.
 * Requirement 7.4 — on quota / write failure, emits `storage-unavailable`
 *                   and keeps the in-memory cache consistent.
 *
 * @param {Array<Object>} products - The full product array to save.
 */
export function persistProducts(products) {
  // Always keep the in-memory cache in sync.
  _products = products;

  if (!isStorageAvailable()) {
    emitStorageUnavailable("localStorage is not available in this context");
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    // Storage quota exceeded or write blocked.
    emitStorageUnavailable(String(err));
  }
}

/**
 * Return the product whose `id` matches `productId`, or `null` if not found.
 *
 * Searches the in-memory cache first.  If the cache has not been populated
 * yet (i.e. `loadAllProducts` was never awaited), falls back to a
 * synchronous localStorage read so that callers do not need to be async.
 *
 * @param {string} productId - The UUID of the product to retrieve.
 * @returns {Object | null}
 */
export function getProduct(productId) {
  // Use the in-memory cache when available.
  if (_products !== null) {
    return _products.find((p) => p.id === productId) ?? null;
  }

  // Synchronous fallback: read directly from localStorage.
  if (isStorageAvailable()) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const all = JSON.parse(raw);
        return all.find((p) => p.id === productId) ?? null;
      }
    } catch (err) {
      console.warn("[DataStore] getProduct: localStorage read failed:", err);
    }
  }

  return null;
}

// ---------------------------------------------------------------------------
// Internal cache management (used by later tasks)
// ---------------------------------------------------------------------------

/**
 * Reset the in-memory cache.  Useful in unit tests and for the
 * importData function (implemented in a later task) that needs to force
 * a full reload from localStorage.
 *
 * @internal
 */
export function _resetCache() {
  _products = null;
}

/**
 * Expose the current in-memory cache without triggering a load.
 * Returns `null` if the cache has not yet been populated.
 *
 * @internal
 * @returns {Array<Object> | null}
 */
export function _getCache() {
  return _products;
}

// ---------------------------------------------------------------------------
// loadProducts — section + filter integration
// ---------------------------------------------------------------------------

/**
 * Load products for a given section, then apply filters and sorting.
 *
 * 1. Delegates to `loadAllProducts()` to fetch / seed the full array.
 * 2. If `section` is not null, keeps only products whose `product.section`
 *    equals the requested section.
 * 3. Passes the (possibly section-filtered) array through `applyFilters`
 *    from searchFilter.js to honour category, price, discount, availability,
 *    and sortBy criteria.
 *
 * Requirements: 2.1, 6.1, 6.2, 6.3, 6.4, 6.5
 *
 * @param {string|null}  section - "arts", "gifts", or null for all sections.
 * @param {object|null}  filters - A FilterOptions object; fields may be null.
 * @returns {Promise<Array<Object>>}  Resolves to the filtered+sorted product array.
 */
export async function loadProducts(section, filters) {
  let allProducts = await loadAllProducts();

  // Apply section constraint when provided
  if (section != null) {
    allProducts = allProducts.filter((product) => product.section === section);
  }

  // Delegate remaining filter + sort logic to applyFilters
  return applyFilters(allProducts, filters);
}

// ---------------------------------------------------------------------------
// Write operations — addProduct (Task 5.1)
// ---------------------------------------------------------------------------

/**
 * Add a new product to the data store.
 *
 * Implements Algorithm 3 from the design document.
 *
 * 1. Validates `formData` via `validateProductForm`; throws `ValidationError`
 *    if any errors are found.
 * 2. Encodes the image:
 *    - If `formData.imageFile` is present → encodes to base64 via
 *      `encodeImageToBase64`.
 *    - Else if `formData.imageUrl` is present → uses it directly.
 *    - Otherwise → throws `ValidationError(["Image is required"])`.
 * 3. Auto-calculates `discountPercent` from the supplied prices.
 * 4. Generates a UUID and ISO timestamps, builds the Product object, appends
 *    it to the persisted array, and returns the new product.
 *
 * Requirements: 8.1, 8.2, 8.4, 8.5, 13.1, 13.2
 *
 * @param {Object} formData - A ProductFormData object.
 * @param {string}       formData.section        - "arts" or "gifts"
 * @param {string}       formData.category       - Valid category for the section
 * @param {string}       formData.name           - Product name (non-empty, ≤120 chars)
 * @param {string}       [formData.description]  - Product description (≤1000 chars)
 * @param {File|null}    [formData.imageFile]     - Raw File object for new uploads
 * @param {string|null}  [formData.imageUrl]      - Existing image URL / data URI
 * @param {number}       formData.originalPrice  - Positive price in INR
 * @param {number}       formData.offerPrice     - Positive price ≤ originalPrice
 * @param {boolean}      formData.isAvailable    - Availability flag
 * @returns {Promise<Object>} Resolves to the newly created Product object.
 * @throws {ValidationError} If validation fails or no image is provided.
 */
export async function addProduct(formData) {
  // Step 1 — validate form fields.
  const errors = validateProductForm(formData);
  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  // Step 2 — resolve image.
  let encodedImage = null;

  if (formData.imageFile != null) {
    encodedImage = await encodeImageToBase64(formData.imageFile);
  } else if (formData.imageUrl != null && formData.imageUrl !== "") {
    encodedImage = formData.imageUrl;
  } else {
    throw new ValidationError(["Image is required"]);
  }

  // Step 3 — auto-calculate discount.
  const discountPercent = Math.round(
    (1 - formData.offerPrice / formData.originalPrice) * 100
  );

  // Step 4 — build the Product object.
  const now = nowISO();
  const newProduct = {
    id: generateUUID(),
    section: formData.section,
    category: formData.category,
    name: (formData.name ?? "").trim(),
    description: (formData.description ?? "").trim(),
    image: encodedImage,
    originalPrice: formData.originalPrice,
    offerPrice: formData.offerPrice,
    discountPercent,
    isAvailable: formData.isAvailable,
    createdAt: now,
    updatedAt: now,
  };

  // Step 5 — persist.
  const allProducts = await loadAllProducts();
  allProducts.push(newProduct);
  persistProducts(allProducts);

  return newProduct;
}

// ---------------------------------------------------------------------------
// updateProduct — Algorithm 4
// ---------------------------------------------------------------------------

/**
 * Update an existing product in the data store.
 *
 * Steps:
 *  1. Load the full product array.
 *  2. Locate the product by `productId`; throw `NotFoundError` if absent.
 *  3. Validate `changes`; throw `ValidationError` on failure.
 *  4. Encode a new image if `changes.imageFile` is provided; otherwise keep
 *     the existing image.
 *  5. Recalculate `discountPercent` from the new prices.
 *  6. Build the updated product, preserving `id` and `createdAt`.
 *  7. Persist and return the updated product.
 *
 * Requirements: 8.3, 14.1, 14.2, 14.3, 14.4, 14.6
 *
 * @param {string} productId - UUID of the product to update.
 * @param {import("../data/categories.js").ProductFormData} changes - New field values.
 * @returns {Promise<Object>} Resolves to the updated product.
 * @throws {NotFoundError} If no product with `productId` exists.
 * @throws {ValidationError} If `changes` fails validation.
 */
export async function updateProduct(productId, changes) {
  const allProducts = await loadAllProducts();

  const index = allProducts.findIndex((p) => p.id === productId);

  if (index === -1) {
    throw new NotFoundError("Product not found: " + productId);
  }

  // Validate the incoming changes before mutating anything.
  const errors = validateProductForm(changes);
  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  const existing = allProducts[index];

  // Resolve image:
  // 1. New file uploaded → encode it.
  // 2. Pre-encoded imageUrl supplied (e.g. already base64 from ProductForm) → use it.
  // 3. Neither → keep the existing stored image.
  let newImage;
  if (changes.imageFile != null) {
    newImage = await encodeImageToBase64(changes.imageFile);
  } else if (changes.imageUrl != null && changes.imageUrl !== "") {
    newImage = changes.imageUrl;
  } else {
    newImage = existing.image;
  }

  // Recalculate discount from the submitted prices — never from form input.
  const discountPercent = Math.round(
    (1 - changes.offerPrice / changes.originalPrice) * 100
  );

  const updated = {
    id: existing.id,                          // preserved — Requirement 8.3
    section: changes.section,
    category: changes.category,
    name: changes.name.trim(),
    description: (changes.description ?? "").trim(),
    image: newImage,
    originalPrice: changes.originalPrice,
    offerPrice: changes.offerPrice,
    discountPercent,
    isAvailable: changes.isAvailable,
    createdAt: existing.createdAt,            // preserved — Requirement 14.3
    updatedAt: nowISO(),                      // refreshed — Requirement 14.6
  };

  allProducts[index] = updated;
  persistProducts(allProducts);

  return updated;
}

// ---------------------------------------------------------------------------
// deleteProduct — Algorithm 5
// ---------------------------------------------------------------------------

/**
 * Delete the product with the given `productId` from the data store.
 *
 * Loads the full product array, filters out the target product, and
 * persists the result.  Throws `NotFoundError` if no product with the
 * supplied id exists, leaving the store unchanged.
 *
 * Requirements: 15.1, 15.3, 15.4
 *
 * @param {string} productId - The UUID of the product to delete.
 * @returns {Promise<void>}
 * @throws {NotFoundError} When no product with `productId` exists.
 */
export async function deleteProduct(productId) {
  const allProducts = await loadAllProducts();
  const initialCount = allProducts.length;

  const remaining = allProducts.filter((product) => product.id !== productId);

  if (remaining.length === initialCount) {
    throw new NotFoundError(`Product not found: ${productId}`);
  }

  persistProducts(remaining);
}

// ---------------------------------------------------------------------------
// Export / Import (Requirements 7.5, 7.6)
// ---------------------------------------------------------------------------

/**
 * Return the full product array as a JSON string.
 *
 * Requirement 7.5 — the DataStore SHALL expose an `exportData()` function
 * that returns the full product array as a JSON string.
 *
 * @returns {Promise<string>}  Resolves to the JSON-serialised product array.
 */
export async function exportData() {
  const products = await loadAllProducts();
  return JSON.stringify(products);
}

/**
 * Replace the current product array with the parsed contents of `json`.
 *
 * Requirement 7.6 — the DataStore SHALL expose an `importData(json)` function
 * that replaces the current product array in localStorage with the parsed
 * contents of the provided JSON string.
 *
 * Steps:
 * 1. Parse the supplied JSON string.
 * 2. Reset the in-memory cache so stale data is not returned.
 * 3. Persist the parsed array to localStorage (via `persistProducts`).
 *
 * @param {string} json - A JSON string representing an array of Product objects.
 * @throws {SyntaxError} If `json` is not valid JSON.
 * @throws {TypeError}  If the parsed value is not an array.
 */
export function importData(json) {
  const parsed = JSON.parse(json); // throws SyntaxError on invalid JSON

  if (!Array.isArray(parsed)) {
    throw new TypeError("[DataStore] importData: JSON must represent an array of products");
  }

  // Discard the cached state so subsequent reads reflect the imported data.
  _resetCache();

  // Persist and update the in-memory cache via persistProducts.
  persistProducts(parsed);
}
