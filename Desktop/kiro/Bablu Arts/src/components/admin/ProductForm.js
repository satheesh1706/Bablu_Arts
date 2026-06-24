/**
 * @file ProductForm.js
 * @description Admin product add/edit form component for Bablu Shop.
 *
 * Public API
 * ----------
 * - `renderProductForm(product, onSave, onCancel)` — returns a DOM element.
 *   Pass `product = null` for add mode; pass an existing Product object for
 *   edit mode.
 *
 * Behaviour
 * ---------
 * - Section selector drives the category dropdown dynamically.
 * - Image file input validates MIME type and size immediately on change;
 *   shows a preview below the input.
 * - In edit mode all fields are pre-filled and the existing image is shown.
 * - On submit, calls `validateProductForm(formData)`.  If errors exist,
 *   each offending field is highlighted red and an error message is shown
 *   below it.  Submission is blocked until all fields are valid.
 * - On success, calls `onSave(formData)` with the assembled FormData object.
 * - Cancel button calls `onCancel()`.
 *
 * Requirements: 9.1–9.10, 10.1, 10.2, 10.3, 10.4, 10.5, 13.1, 13.2, 13.3,
 *               14.1, 14.2, 14.5
 */

import {
  SECTION_TYPES,
  ARTS_CATEGORIES,
  GIFTS_CATEGORIES,
  MAX_NAME_LENGTH,
  MAX_DESC_LENGTH,
  MAX_IMAGE_BYTES,
} from "../../data/categories.js";
import { validateProductForm } from "../../store/validation.js";
import { encodeImageToBase64 } from "../../utils/image.js";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Human-readable image error shown for bad MIME type or oversized files. */
const IMAGE_ERROR_MESSAGE = "Please upload an image file smaller than 2 MB";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Return the category array for the given section string.
 *
 * @param {string} section - "arts" or "gifts"
 * @returns {readonly string[]}
 */
function getCategoriesForSection(section) {
  if (section === SECTION_TYPES.ARTS) return ARTS_CATEGORIES;
  if (section === SECTION_TYPES.GIFTS) return GIFTS_CATEGORIES;
  return [];
}

/**
 * Apply an error state to a form field wrapper element.
 *
 * Sets the inner `<input>|<select>|<textarea>` border to red and appends an
 * error message `<p>` below it.  If `message` is falsy the error state is
 * cleared instead.
 *
 * @param {HTMLElement} wrapper  - Container element holding the field + label
 * @param {HTMLElement} control  - The actual input / select / textarea
 * @param {string}      message  - Error message to display (empty to clear)
 */
function setFieldError(wrapper, control, message) {
  // Remove any existing error paragraph in this wrapper
  const existing = wrapper.querySelector(".field-error");
  if (existing) existing.remove();

  if (message) {
    control.classList.add("border-red-500", "focus:ring-red-400");
    control.classList.remove("border-gray-300", "focus:ring-indigo-400");
    control.setAttribute("aria-invalid", "true");

    const errEl = document.createElement("p");
    errEl.className = "field-error text-red-500 text-xs mt-1";
    errEl.setAttribute("role", "alert");
    errEl.textContent = message;
    wrapper.appendChild(errEl);
  } else {
    control.classList.remove("border-red-500", "focus:ring-red-400");
    control.classList.add("border-gray-300", "focus:ring-indigo-400");
    control.removeAttribute("aria-invalid");
  }
}

/**
 * Clear all error states from every field inside `formEl`.
 *
 * @param {HTMLFormElement} formEl
 */
function clearAllErrors(formEl) {
  formEl.querySelectorAll(".field-error").forEach((el) => el.remove());
  formEl.querySelectorAll("[aria-invalid]").forEach((el) => {
    el.removeAttribute("aria-invalid");
    el.classList.remove("border-red-500", "focus:ring-red-400");
    el.classList.add("border-gray-300", "focus:ring-indigo-400");
  });
}

/**
 * Build a labelled form field row (label + control wrapper).
 *
 * @param {string}      labelText  - Visible label text
 * @param {HTMLElement} control    - The input / select / textarea element
 * @param {boolean}     [required] - Whether to append a required asterisk
 * @returns {{ wrapper: HTMLElement, label: HTMLLabelElement }}
 */
function buildFieldRow(labelText, control, required = false) {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-1";

  const label = document.createElement("label");
  label.className = "text-sm font-medium text-gray-700";

  if (required) {
    label.innerHTML = `${labelText} <span class="text-red-500" aria-hidden="true">*</span>`;
  } else {
    label.textContent = labelText;
  }

  // Wire label → control via id
  if (control.id) {
    label.setAttribute("for", control.id);
  }

  wrapper.appendChild(label);
  wrapper.appendChild(control);

  return { wrapper, label };
}

/**
 * Shared Tailwind classes for text inputs, selects, and textareas.
 */
const INPUT_BASE_CLASSES = [
  "w-full rounded-lg border border-gray-300 px-3 py-2",
  "text-sm text-gray-800 bg-white",
  "focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400",
  "transition-colors duration-150",
].join(" ");

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Render the product add/edit form.
 *
 * @param {Object|null}  product   - Existing product for edit mode, or null for add
 * @param {Function}     onSave    - Called with formData when submit succeeds
 * @param {Function}     onCancel  - Called when the cancel button is clicked
 * @returns {HTMLElement}
 *
 * Requirements: 9.1–9.10, 10.1–10.5, 13.1, 13.2, 13.3, 14.1, 14.2, 14.5
 */
export function renderProductForm(product, onSave, onCancel) {
  const isEditMode = product !== null && product !== undefined;

  // -------------------------------------------------------------------------
  // Root container
  // -------------------------------------------------------------------------
  const root = document.createElement("div");
  root.className = "bg-white rounded-2xl shadow-md p-6 w-full max-w-2xl mx-auto";

  // -------------------------------------------------------------------------
  // Heading
  // -------------------------------------------------------------------------
  const heading = document.createElement("h2");
  heading.className = "text-xl font-bold text-gray-800 mb-6";
  heading.textContent = isEditMode ? "Edit Product" : "Add New Product";
  root.appendChild(heading);

  // -------------------------------------------------------------------------
  // Form element
  // -------------------------------------------------------------------------
  const form = document.createElement("form");
  form.noValidate = true; // We do our own validation
  form.className = "flex flex-col gap-5";
  form.setAttribute("aria-label", isEditMode ? "Edit product form" : "Add product form");

  // -------------------------------------------------------------------------
  // State: track selected image file and preview URL
  // -------------------------------------------------------------------------
  let selectedImageFile = null;
  let imagePreviewUrl = isEditMode ? (product.image || null) : null;

  // -------------------------------------------------------------------------
  // Section selector
  // -------------------------------------------------------------------------
  const sectionSelect = document.createElement("select");
  sectionSelect.id = "pf-section";
  sectionSelect.className = INPUT_BASE_CLASSES;

  const sectionPlaceholder = document.createElement("option");
  sectionPlaceholder.value = "";
  sectionPlaceholder.textContent = "— Select section —";
  sectionPlaceholder.disabled = true;
  sectionSelect.appendChild(sectionPlaceholder);

  [
    { value: SECTION_TYPES.ARTS, label: "Bablu Arts & Stickering" },
    { value: SECTION_TYPES.GIFTS, label: "Bablu Gifts" },
  ].forEach(({ value, label }) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label;
    sectionSelect.appendChild(opt);
  });

  // Pre-fill in edit mode
  if (isEditMode && product.section) {
    sectionSelect.value = product.section;
  } else {
    sectionSelect.value = "";
  }

  const { wrapper: sectionWrapper } = buildFieldRow("Section", sectionSelect, true);

  // -------------------------------------------------------------------------
  // Category selector (filtered by section)
  // -------------------------------------------------------------------------
  const categorySelect = document.createElement("select");
  categorySelect.id = "pf-category";
  categorySelect.className = INPUT_BASE_CLASSES;

  /** Rebuild category <option>s whenever section changes */
  function rebuildCategoryOptions(currentSection, selectedCategory) {
    categorySelect.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "— Select category —";
    placeholder.disabled = true;
    categorySelect.appendChild(placeholder);

    const cats = getCategoriesForSection(currentSection);
    cats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      categorySelect.appendChild(opt);
    });

    if (selectedCategory && cats.includes(selectedCategory)) {
      categorySelect.value = selectedCategory;
    } else {
      categorySelect.value = "";
    }
  }

  // Initial population
  const initialSection = isEditMode ? (product.section || "") : "";
  rebuildCategoryOptions(initialSection, isEditMode ? product.category : "");

  // Wire section change → rebuild categories
  sectionSelect.addEventListener("change", () => {
    rebuildCategoryOptions(sectionSelect.value, "");
    // Clear any section/category errors
    const catWrapper = categorySelect.closest(".flex.flex-col");
    if (catWrapper) setFieldError(catWrapper, categorySelect, "");
    setFieldError(sectionWrapper, sectionSelect, "");
  });

  const { wrapper: categoryWrapper } = buildFieldRow("Category", categorySelect, true);

  // -------------------------------------------------------------------------
  // Name input
  // -------------------------------------------------------------------------
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.id = "pf-name";
  nameInput.className = INPUT_BASE_CLASSES;
  nameInput.placeholder = "Product name";
  nameInput.maxLength = MAX_NAME_LENGTH;
  nameInput.setAttribute("aria-required", "true");
  if (isEditMode) nameInput.value = product.name || "";

  const { wrapper: nameWrapper } = buildFieldRow("Product Name", nameInput, true);

  // -------------------------------------------------------------------------
  // Description textarea
  // -------------------------------------------------------------------------
  const descTextarea = document.createElement("textarea");
  descTextarea.id = "pf-description";
  descTextarea.className = INPUT_BASE_CLASSES + " resize-y min-h-[80px]";
  descTextarea.placeholder = "Product description (optional)";
  descTextarea.maxLength = MAX_DESC_LENGTH;
  descTextarea.rows = 3;
  if (isEditMode) descTextarea.value = product.description || "";

  const { wrapper: descWrapper } = buildFieldRow("Description", descTextarea);

  // -------------------------------------------------------------------------
  // Image upload + preview
  // -------------------------------------------------------------------------
  const imageWrapper = document.createElement("div");
  imageWrapper.className = "flex flex-col gap-1";

  const imageLabel = document.createElement("label");
  imageLabel.setAttribute("for", "pf-image");
  imageLabel.className = "text-sm font-medium text-gray-700";
  imageLabel.innerHTML = `Image${isEditMode ? "" : ' <span class="text-red-500" aria-hidden="true">*</span>'}`;
  imageWrapper.appendChild(imageLabel);

  // Preview container (shown when an image is available)
  const previewContainer = document.createElement("div");
  previewContainer.className = "relative w-32 h-32 rounded-lg overflow-hidden border border-gray-200 bg-gray-50";
  previewContainer.style.display = imagePreviewUrl ? "block" : "none";

  const previewImg = document.createElement("img");
  previewImg.className = "w-full h-full object-cover";
  previewImg.alt = "Product image preview";
  if (imagePreviewUrl) previewImg.src = imagePreviewUrl;
  previewContainer.appendChild(previewImg);

  imageWrapper.appendChild(previewContainer);

  // File input
  const imageFileInput = document.createElement("input");
  imageFileInput.type = "file";
  imageFileInput.id = "pf-image";
  imageFileInput.accept = "image/*";
  imageFileInput.className = [
    "block w-full text-sm text-gray-600",
    "file:mr-3 file:py-1.5 file:px-4",
    "file:rounded-lg file:border-0",
    "file:text-sm file:font-medium",
    "file:bg-indigo-50 file:text-indigo-700",
    "hover:file:bg-indigo-100",
    "cursor-pointer",
  ].join(" ");

  imageWrapper.appendChild(imageFileInput);

  // Validate and preview image on file selection
  imageFileInput.addEventListener("change", () => {
    const file = imageFileInput.files[0] || null;

    // Clear existing image error
    const existingErr = imageWrapper.querySelector(".field-error");
    if (existingErr) existingErr.remove();
    imageFileInput.classList.remove("border-red-500");

    if (!file) {
      // No file chosen — keep existing preview
      selectedImageFile = null;
      return;
    }

    // Validate MIME type and size immediately — Requirement 10.2, 10.3
    const isValidMime = file.type.startsWith("image/");
    const isValidSize = file.size <= MAX_IMAGE_BYTES;

    if (!isValidMime || !isValidSize) {
      // Show error; do NOT update preview or selectedImageFile
      const errEl = document.createElement("p");
      errEl.className = "field-error text-red-500 text-xs mt-1";
      errEl.setAttribute("role", "alert");
      errEl.textContent = IMAGE_ERROR_MESSAGE;
      imageWrapper.appendChild(errEl);

      // Reset file input so the bad file isn't submitted
      imageFileInput.value = "";
      selectedImageFile = null;
      return;
    }

    // Valid file — show preview
    selectedImageFile = file;
    const objectUrl = URL.createObjectURL(file);
    previewImg.src = objectUrl;
    previewContainer.style.display = "block";
  });

  // -------------------------------------------------------------------------
  // Prices row: originalPrice + offerPrice side-by-side on wider screens
  // -------------------------------------------------------------------------
  const pricesRow = document.createElement("div");
  pricesRow.className = "grid grid-cols-1 sm:grid-cols-2 gap-4";

  // Original price
  const originalPriceInput = document.createElement("input");
  originalPriceInput.type = "number";
  originalPriceInput.id = "pf-original-price";
  originalPriceInput.className = INPUT_BASE_CLASSES;
  originalPriceInput.placeholder = "0";
  originalPriceInput.min = "0.01";
  originalPriceInput.step = "0.01";
  originalPriceInput.setAttribute("aria-required", "true");
  if (isEditMode) originalPriceInput.value = product.originalPrice ?? "";

  const { wrapper: originalPriceWrapper } = buildFieldRow(
    "Original Price (₹)",
    originalPriceInput,
    true
  );

  // Offer price
  const offerPriceInput = document.createElement("input");
  offerPriceInput.type = "number";
  offerPriceInput.id = "pf-offer-price";
  offerPriceInput.className = INPUT_BASE_CLASSES;
  offerPriceInput.placeholder = "0";
  offerPriceInput.min = "0.01";
  offerPriceInput.step = "0.01";
  offerPriceInput.setAttribute("aria-required", "true");
  if (isEditMode) offerPriceInput.value = product.offerPrice ?? "";

  const { wrapper: offerPriceWrapper } = buildFieldRow(
    "Offer Price (₹)",
    offerPriceInput,
    true
  );

  pricesRow.appendChild(originalPriceWrapper);
  pricesRow.appendChild(offerPriceWrapper);

  // -------------------------------------------------------------------------
  // Availability checkbox
  // -------------------------------------------------------------------------
  const availabilityWrapper = document.createElement("div");
  availabilityWrapper.className = "flex items-center gap-3";

  const availabilityCheckbox = document.createElement("input");
  availabilityCheckbox.type = "checkbox";
  availabilityCheckbox.id = "pf-is-available";
  availabilityCheckbox.className =
    "w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-400 cursor-pointer";
  availabilityCheckbox.checked = isEditMode ? Boolean(product.isAvailable) : true;

  const availabilityLabel = document.createElement("label");
  availabilityLabel.setAttribute("for", "pf-is-available");
  availabilityLabel.className = "text-sm font-medium text-gray-700 cursor-pointer select-none";
  availabilityLabel.textContent = "Available for purchase";

  availabilityWrapper.appendChild(availabilityCheckbox);
  availabilityWrapper.appendChild(availabilityLabel);

  // -------------------------------------------------------------------------
  // Validation error summary (shown at top of form on submit failure)
  // -------------------------------------------------------------------------
  const errorSummary = document.createElement("div");
  errorSummary.className =
    "hidden rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm";
  errorSummary.setAttribute("role", "alert");
  errorSummary.setAttribute("aria-live", "polite");

  // -------------------------------------------------------------------------
  // Action buttons
  // -------------------------------------------------------------------------
  const actionsRow = document.createElement("div");
  actionsRow.className = "flex flex-col sm:flex-row gap-3 pt-2";

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.className = [
    "flex-1 sm:flex-none px-6 py-2.5 rounded-lg",
    "bg-indigo-600 text-white text-sm font-semibold",
    "hover:bg-indigo-700 active:bg-indigo-800",
    "focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1",
    "transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed",
  ].join(" ");
  submitBtn.textContent = isEditMode ? "Save Changes" : "Add Product";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = [
    "flex-1 sm:flex-none px-6 py-2.5 rounded-lg",
    "bg-white text-gray-700 text-sm font-semibold border border-gray-300",
    "hover:bg-gray-50 active:bg-gray-100",
    "focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-1",
    "transition-colors duration-150",
  ].join(" ");
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => {
    if (typeof onCancel === "function") onCancel();
  });

  actionsRow.appendChild(submitBtn);
  actionsRow.appendChild(cancelBtn);

  // -------------------------------------------------------------------------
  // Assemble form
  // -------------------------------------------------------------------------
  form.appendChild(errorSummary);
  form.appendChild(sectionWrapper);
  form.appendChild(categoryWrapper);
  form.appendChild(nameWrapper);
  form.appendChild(descWrapper);
  form.appendChild(imageWrapper);
  form.appendChild(pricesRow);
  form.appendChild(availabilityWrapper);
  form.appendChild(actionsRow);

  // -------------------------------------------------------------------------
  // Map validation error strings → field wrappers + controls
  // -------------------------------------------------------------------------
  /**
   * Given the errors array from validateProductForm, highlight each relevant
   * field and show the per-field message.
   *
   * Requirements: 9.9
   *
   * @param {string[]} errors
   */
  function applyFieldErrors(errors) {
    // Clear previous errors first
    clearAllErrors(form);
    errorSummary.classList.add("hidden");

    if (errors.length === 0) return;

    errors.forEach((msg) => {
      if (msg === "Product name is required" || msg.includes("Product name must be")) {
        setFieldError(nameWrapper, nameInput, msg);
      } else if (msg.includes("Description must be")) {
        setFieldError(descWrapper, descTextarea, msg);
      } else if (msg.includes("Original price")) {
        setFieldError(originalPriceWrapper, originalPriceInput, msg);
      } else if (msg.includes("Offer price")) {
        setFieldError(offerPriceWrapper, offerPriceInput, msg);
      } else if (msg === "Invalid section") {
        setFieldError(sectionWrapper, sectionSelect, msg);
      } else if (msg.includes("Category is not valid")) {
        setFieldError(categoryWrapper, categorySelect, msg);
      } else {
        // Fallback: surface in error summary
        errorSummary.textContent = msg;
        errorSummary.classList.remove("hidden");
      }
    });
  }

  // -------------------------------------------------------------------------
  // Submit handler
  // -------------------------------------------------------------------------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Disable button to prevent double-submit
    submitBtn.disabled = true;
    submitBtn.textContent = isEditMode ? "Saving…" : "Adding…";

    // Build formData object
    const originalPriceVal = parseFloat(originalPriceInput.value);
    const offerPriceVal = parseFloat(offerPriceInput.value);

    /** @type {import("../../store/dataStore.js").ProductFormData} */
    const formData = {
      section: sectionSelect.value,
      category: categorySelect.value,
      name: nameInput.value,
      description: descTextarea.value,
      imageFile: selectedImageFile,                      // null when no new file
      imageUrl: isEditMode ? (product.image || null) : null, // preserve existing — Req 10.4
      originalPrice: isNaN(originalPriceVal) ? 0 : originalPriceVal,
      offerPrice: isNaN(offerPriceVal) ? 0 : offerPriceVal,
      isAvailable: availabilityCheckbox.checked,
    };

    // --- Image guard for add mode: require an image ---
    if (!isEditMode && !selectedImageFile) {
      applyFieldErrors([]);
      const errEl = document.createElement("p");
      errEl.className = "field-error text-red-500 text-xs mt-1";
      errEl.setAttribute("role", "alert");
      errEl.textContent = "Please select an image for the product.";
      imageWrapper.appendChild(errEl);
      submitBtn.disabled = false;
      submitBtn.textContent = "Add Product";
      return;
    }

    // --- Run validateProductForm ---
    const errors = validateProductForm(formData);

    if (errors.length > 0) {
      applyFieldErrors(errors);
      submitBtn.disabled = false;
      submitBtn.textContent = isEditMode ? "Save Changes" : "Add Product";
      return;
    }

    // --- Encode image if a new file was selected ---
    if (selectedImageFile) {
      try {
        const encoded = await encodeImageToBase64(selectedImageFile);
        formData.imageUrl = encoded;  // pass base64 to updateProduct via imageUrl
        formData.imageFile = null;    // already encoded; don't double-encode in store
      } catch (encodeErr) {
        const errEl = document.createElement("p");
        errEl.className = "field-error text-red-500 text-xs mt-1";
        errEl.setAttribute("role", "alert");
        errEl.textContent = IMAGE_ERROR_MESSAGE;
        const existingErr = imageWrapper.querySelector(".field-error");
        if (existingErr) existingErr.remove();
        imageWrapper.appendChild(errEl);
        submitBtn.disabled = false;
        submitBtn.textContent = isEditMode ? "Save Changes" : "Add Product";
        return;
      }
    }

    // --- Validation passed — invoke onSave ---
    if (typeof onSave === "function") {
      try {
        await onSave(formData);
      } catch (saveErr) {
        // Surface store-level errors (e.g. ValidationError from addProduct)
        errorSummary.textContent =
          saveErr?.message || "An unexpected error occurred. Please try again.";
        errorSummary.classList.remove("hidden");
      }
    }

    submitBtn.disabled = false;
    submitBtn.textContent = isEditMode ? "Save Changes" : "Add Product";
  });

  root.appendChild(form);

  return root;
}
