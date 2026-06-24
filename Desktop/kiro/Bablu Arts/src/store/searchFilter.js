/**
 * @file searchFilter.js
 * @description Search, filter, and sort logic for Bablu Shop product catalog.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.7
 */

import { SORT_FIELDS } from "../data/categories.js";

// ---------------------------------------------------------------------------
// matchesFilters
// ---------------------------------------------------------------------------

/**
 * Returns `true` if and only if the product satisfies ALL non-null filter criteria.
 * A null/undefined filter field means "no constraint on this dimension".
 * Does not mutate `product` or `filters`.
 *
 * FilterOptions fields evaluated:
 *   - category    : product.category === filters.category
 *   - minPrice    : product.offerPrice >= filters.minPrice
 *   - maxPrice    : product.offerPrice <= filters.maxPrice
 *   - hasDiscount : if true, product.discountPercent > 0
 *   - isAvailable : product.isAvailable === filters.isAvailable
 *   - section     : product.section === filters.section
 *   - sortBy      : ignored here (handled by sortProducts)
 *
 * @param {object} product  - A Product object from the data store.
 * @param {object} filters  - A FilterOptions object; individual fields may be null/undefined.
 * @returns {boolean}
 */
export function matchesFilters(product, filters) {
  if (!filters) return true;

  // section
  if (filters.section != null && product.section !== filters.section) {
    return false;
  }

  // category
  if (filters.category != null && product.category !== filters.category) {
    return false;
  }

  // minPrice — based on offerPrice
  if (filters.minPrice != null && product.offerPrice < filters.minPrice) {
    return false;
  }

  // maxPrice — based on offerPrice
  if (filters.maxPrice != null && product.offerPrice > filters.maxPrice) {
    return false;
  }

  // hasDiscount — only constrained when explicitly true or false
  if (filters.hasDiscount != null) {
    const productHasDiscount = product.discountPercent > 0;
    if (productHasDiscount !== filters.hasDiscount) {
      return false;
    }
  }

  // isAvailable
  if (filters.isAvailable != null && product.isAvailable !== filters.isAvailable) {
    return false;
  }

  return true;
}

// ---------------------------------------------------------------------------
// sortProducts
// ---------------------------------------------------------------------------

/**
 * Returns a new sorted array; the original array is NOT mutated.
 *
 * Sort orders:
 *   "name"       → alphabetical ascending by product.name
 *   "price_asc"  → ascending by product.offerPrice
 *   "price_desc" → descending by product.offerPrice
 *   "discount"   → descending by product.discountPercent
 *
 * An unrecognised or null sortBy value returns a shallow copy in original order.
 *
 * @param {object[]} products - Array of Product objects.
 * @param {string}   sortBy   - One of the SORT_FIELDS values.
 * @returns {object[]} New sorted array.
 */
export function sortProducts(products, sortBy) {
  // Always work on a shallow copy to guarantee non-mutation
  const copy = products.slice();

  switch (sortBy) {
    case SORT_FIELDS.NAME:
      copy.sort((a, b) => a.name.localeCompare(b.name));
      break;

    case SORT_FIELDS.PRICE_ASC:
      copy.sort((a, b) => a.offerPrice - b.offerPrice);
      break;

    case SORT_FIELDS.PRICE_DESC:
      copy.sort((a, b) => b.offerPrice - a.offerPrice);
      break;

    case SORT_FIELDS.DISCOUNT:
      copy.sort((a, b) => b.discountPercent - a.discountPercent);
      break;

    default:
      // No recognised sort field — return copy in original order
      break;
  }

  return copy;
}

// ---------------------------------------------------------------------------
// applyFilters
// ---------------------------------------------------------------------------

/**
 * Applies `matchesFilters` to every product, then sorts the survivors with
 * `sortProducts` using `filters.sortBy`.
 *
 * @param {object[]} products - Array of Product objects.
 * @param {object}   filters  - A FilterOptions object.
 * @returns {object[]} Filtered and sorted array (new array; originals untouched).
 */
export function applyFilters(products, filters) {
  const filtered = products.filter((product) => matchesFilters(product, filters));
  const sortBy = filters && filters.sortBy != null ? filters.sortBy : null;
  return sortProducts(filtered, sortBy);
}

// ---------------------------------------------------------------------------
// searchProducts
// ---------------------------------------------------------------------------

/**
 * Searches `allProducts` for products matching `query` (case-insensitive,
 * checked against name, description, and category), then applies `filters`
 * via `matchesFilters`, and finally sorts the survivors with `sortProducts`.
 *
 * A whitespace-only or empty query is treated as "no text constraint" —
 * i.e., all products pass the text-match step and are only filtered by the
 * active filter criteria.
 *
 * Algorithm 2 from design.md.
 *
 * @param {string}   query       - Free-text search string (may be empty/whitespace).
 * @param {object}   filters     - A FilterOptions object; individual fields may be null/undefined.
 * @param {object[]} allProducts - Array of Product objects to search through.
 * @returns {object[]} Filtered and sorted array (new array; originals untouched).
 *
 * Requirements: 5.1, 5.2
 */
export function searchProducts(query, filters, allProducts) {
  const normalizedQuery = (query || "").trim().toLowerCase();
  const results = [];

  for (const product of allProducts) {
    // Text-match step — skipped entirely when query is empty/whitespace-only
    if (normalizedQuery !== "") {
      const nameMatch = (product.name || "").toLowerCase().includes(normalizedQuery);
      const descMatch = (product.description || "").toLowerCase().includes(normalizedQuery);
      const catMatch  = (product.category || "").toLowerCase().includes(normalizedQuery);

      if (!nameMatch && !descMatch && !catMatch) {
        continue;
      }
    }

    // Filter step
    if (!matchesFilters(product, filters)) {
      continue;
    }

    results.push(product);
  }

  const sortBy = filters && filters.sortBy != null ? filters.sortBy : null;
  return sortProducts(results, sortBy);
}
