/**
 * @file validation.js
 * @description Product form validation logic for Bablu Shop (Algorithm 7).
 *
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8
 */

import { MAX_NAME_LENGTH, MAX_DESC_LENGTH } from "../data/categories.js";
import { isValidSection, isValidCategory } from "../utils/categories.js";

/**
 * Validates a product form submission against all business rules.
 *
 * Never throws — all errors are collected and returned as strings so the
 * caller can display them to the user.
 *
 * @param {import("../data/categories.js").ProductFormData} formData - The
 *   form data object to validate.
 * @returns {string[]} An array of error message strings. Empty when valid.
 */
export function validateProductForm(formData) {
  const errors = [];

  // --- Name (Requirements 9.1, 9.2) ---
  const trimmedName = (formData.name ?? "").trim();
  if (trimmedName.length === 0) {
    errors.push("Product name is required");
  } else if (formData.name.length > MAX_NAME_LENGTH) {
    errors.push(`Product name must be ${MAX_NAME_LENGTH} characters or fewer`);
  }

  // --- Description (Requirement 9.3) ---
  const description = formData.description ?? "";
  if (description.length > MAX_DESC_LENGTH) {
    errors.push(`Description must be ${MAX_DESC_LENGTH} characters or fewer`);
  }

  // --- Original price (Requirement 9.4) ---
  if (formData.originalPrice <= 0) {
    errors.push("Original price must be greater than zero");
  }

  // --- Offer price (Requirements 9.5, 9.6) ---
  if (formData.offerPrice <= 0) {
    errors.push("Offer price must be greater than zero");
  } else if (formData.offerPrice > formData.originalPrice) {
    errors.push("Offer price cannot exceed original price");
  }

  // --- Section and category (Requirements 9.7, 9.8) ---
  if (!isValidSection(formData.section)) {
    errors.push("Invalid section");
  } else if (!isValidCategory(formData.section, formData.category)) {
    errors.push("Category is not valid for the selected section");
  }

  return errors;
}
