/**
 * @file ProductCard.js
 * @description Compact product card component for the public catalog grid.
 *
 * Public API
 * ----------
 * - `renderProductCard(product)` — returns a DOM element representing a single
 *   product card.  Clicking the card navigates to the product detail view via
 *   the client-side router.
 *
 * Requirements: 2.6, 3.1, 3.2, 3.3, 3.4
 */

import { navigate, ROUTES } from "../router/router.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Format a numeric price as an Indian-locale rupee string.
 *
 * @param {number} price
 * @returns {string} e.g. "₹1,23,456"
 */
function formatPrice(price) {
  return `₹${price.toLocaleString("en-IN")}`;
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Render a product card DOM element.
 *
 * The card is fully self-contained: it applies Tailwind CSS classes for layout,
 * hover effects, and responsive sizing.  Clicking anywhere on the card
 * navigates to `#/product/:id`.
 *
 * @param {Object} product
 * @param {string}  product.id
 * @param {string}  product.name
 * @param {string}  product.image          - Base64 data URI or URL string
 * @param {number}  product.originalPrice
 * @param {number}  product.offerPrice
 * @param {number}  product.discountPercent
 * @param {boolean} product.isAvailable
 * @returns {HTMLElement}
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4
 */
export function renderProductCard(product) {
  const {
    id,
    name,
    image,
    originalPrice,
    offerPrice,
    discountPercent,
    isAvailable,
  } = product;

  const hasDiscount = offerPrice < originalPrice;

  // -------------------------------------------------------------------------
  // Root article element
  // -------------------------------------------------------------------------
  const card = document.createElement("article");
  card.setAttribute("role", "article");
  card.setAttribute(
    "aria-label",
    `${name}${!isAvailable ? " — Unavailable" : ""}`
  );
  card.className = [
    "relative flex flex-col bg-white rounded-2xl shadow-md overflow-hidden",
    "cursor-pointer select-none",
    "transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
  ].join(" ");
  card.setAttribute("tabindex", "0");

  // Navigate on click (keyboard Enter/Space also fires click on focusable elements)
  card.addEventListener("click", () => {
    navigate(ROUTES.PRODUCT.replace(":id", id));
  });
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(ROUTES.PRODUCT.replace(":id", id));
    }
  });

  // -------------------------------------------------------------------------
  // Image wrapper
  // -------------------------------------------------------------------------
  const imageWrapper = document.createElement("div");
  imageWrapper.className = "relative w-full aspect-square overflow-hidden bg-gray-100";

  // Product image — Requirement 2.6, 3.4
  const img = document.createElement("img");
  img.src = image;
  img.alt = name;
  img.loading = "lazy"; // Requirement 2.6
  img.className = "w-full h-full object-cover transition-transform duration-300 hover:scale-105";

  imageWrapper.appendChild(img);

  // Discount badge (top-left) — Requirement 3.2
  if (hasDiscount) {
    const discountBadge = document.createElement("span");
    discountBadge.className = [
      "absolute top-2 left-2 z-10",
      "bg-red-500 text-white text-xs font-bold",
      "px-2 py-0.5 rounded-full shadow",
    ].join(" ");
    discountBadge.textContent = `${discountPercent}% OFF`;
    imageWrapper.appendChild(discountBadge);
  }

  // Unavailability badge (bottom overlay) — Requirement 3.3
  if (!isAvailable) {
    const unavailableBadge = document.createElement("div");
    unavailableBadge.className = [
      "absolute inset-0 flex items-end justify-center pb-3",
      "bg-black/30",
    ].join(" ");

    const unavailableLabel = document.createElement("span");
    unavailableLabel.className = [
      "bg-gray-800 text-white text-xs font-semibold",
      "px-3 py-1 rounded-full tracking-wide",
    ].join(" ");
    unavailableLabel.textContent = "Unavailable";

    unavailableBadge.appendChild(unavailableLabel);
    imageWrapper.appendChild(unavailableBadge);
  }

  card.appendChild(imageWrapper);

  // -------------------------------------------------------------------------
  // Card body
  // -------------------------------------------------------------------------
  const body = document.createElement("div");
  body.className = "flex flex-col gap-1 p-3 flex-1";

  // Product name — Requirement 3.1
  const nameEl = document.createElement("h3");
  nameEl.className = "text-sm font-semibold text-gray-800 line-clamp-2 leading-snug";
  nameEl.textContent = name;
  body.appendChild(nameEl);

  // Price row — Requirement 3.1, 3.2
  const priceRow = document.createElement("div");
  priceRow.className = "flex items-center gap-2 mt-auto pt-1 flex-wrap";

  // Offer price (always shown) — Requirement 3.1
  const offerPriceEl = document.createElement("span");
  offerPriceEl.className = "text-base font-bold text-indigo-700";
  offerPriceEl.textContent = formatPrice(offerPrice);
  priceRow.appendChild(offerPriceEl);

  // Strikethrough original price (only when discount applies) — Requirement 3.2
  if (hasDiscount) {
    const originalPriceEl = document.createElement("span");
    originalPriceEl.className = "text-xs text-gray-400 line-through";
    originalPriceEl.textContent = formatPrice(originalPrice);
    priceRow.appendChild(originalPriceEl);
  }

  body.appendChild(priceRow);

  // Availability indicator below price — Requirement 3.3
  const availabilityEl = document.createElement("span");
  if (isAvailable) {
    availabilityEl.className = "text-xs font-medium text-green-600 mt-0.5";
    availabilityEl.textContent = "In Stock";
  } else {
    availabilityEl.className = "text-xs font-medium text-red-500 mt-0.5";
    availabilityEl.textContent = "Out of Stock";
  }
  body.appendChild(availabilityEl);

  card.appendChild(body);

  return card;
}
