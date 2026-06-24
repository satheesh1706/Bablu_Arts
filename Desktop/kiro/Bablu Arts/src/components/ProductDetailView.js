/**
 * @file ProductDetailView.js
 * @description Full-screen product detail view component for Bablu Shop.
 *
 * Renders a complete product detail page including all product fields,
 * a back navigation button, and a WhatsApp contact call-to-action.
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */

// WhatsApp business number for contact CTA
const WHATSAPP_NUMBER = "919876543210";

/**
 * Format a numeric price as Indian Rupee string.
 *
 * @param {number} price - Price value in INR.
 * @returns {string} Formatted price, e.g. "₹1,49,999"
 */
function formatPrice(price) {
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

/**
 * Build the WhatsApp deep-link URL for a product enquiry.
 *
 * @param {string} productName - Name of the product.
 * @returns {string} Full WhatsApp URL with pre-filled message.
 */
function buildWhatsAppUrl(productName) {
  const message = encodeURIComponent(`I'm interested in ${productName}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

/**
 * Render a full product detail view as a DOM element.
 *
 * Displays all product fields:
 * - Image (with alt text)
 * - Name
 * - Full description
 * - Offer price (prominently)
 * - Original price with strikethrough (only when offerPrice < originalPrice)
 * - Discount percentage badge (only when offerPrice < originalPrice)
 * - Availability indicator
 * - Contact CTA (WhatsApp link)
 * - Back button
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4
 *
 * @param {Object} product           - Product data object.
 * @param {string} product.id        - Unique product ID.
 * @param {string} product.name      - Product name.
 * @param {string} product.description - Full product description.
 * @param {string} product.image     - Base64 data URI or URL for the product image.
 * @param {number} product.originalPrice  - Original price in INR.
 * @param {number} product.offerPrice     - Offer/sale price in INR.
 * @param {number} product.discountPercent - Pre-calculated discount percentage.
 * @param {boolean} product.isAvailable   - Whether the product is currently available.
 * @param {string} product.category  - Product category.
 * @param {string} product.section   - Product section ("arts" or "gifts").
 * @param {Function} onBack     - Callback invoked when the back button is clicked.
 * @param {Function} [onContact] - Optional callback invoked when the contact CTA
 *                                  is clicked. When omitted, the CTA opens the
 *                                  WhatsApp link directly via its href.
 * @returns {HTMLElement} A fully constructed DOM element for the detail view.
 */
export function renderProductDetail(product, onBack, onContact) {
  const hasDiscount =
    typeof product.offerPrice === "number" &&
    typeof product.originalPrice === "number" &&
    product.offerPrice < product.originalPrice;

  // ── Root container ──────────────────────────────────────────────────────────
  const root = document.createElement("div");
  root.className = "min-h-screen bg-gray-50";

  // ── Inner wrapper (max width + padding) ─────────────────────────────────────
  const wrapper = document.createElement("div");
  wrapper.className = "max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8";

  // ── Back button ─────────────────────────────────────────────────────────────
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className =
    "inline-flex items-center gap-2 mb-6 text-sm font-medium text-primary-700 " +
    "hover:text-primary-900 focus:outline-none focus:ring-2 focus:ring-primary-500 " +
    "focus:ring-offset-2 rounded transition-colors";
  backBtn.setAttribute("aria-label", "Go back to catalog");
  backBtn.innerHTML =
    '<span aria-hidden="true" class="text-lg leading-none">←</span>' +
    '<span>Back to Catalog</span>';
  backBtn.addEventListener("click", () => {
    if (typeof onBack === "function") {
      onBack();
    }
  });

  // ── Card ────────────────────────────────────────────────────────────────────
  const card = document.createElement("div");
  card.className =
    "bg-white rounded-2xl shadow-md overflow-hidden";

  // ── Two-column layout (image | details) on md+ screens ──────────────────────
  const grid = document.createElement("div");
  grid.className = "md:flex";

  // ── Image column ────────────────────────────────────────────────────────────
  const imageCol = document.createElement("div");
  imageCol.className =
    "md:w-1/2 bg-gray-100 flex items-center justify-center relative";

  const img = document.createElement("img");
  img.src = product.image || "";
  img.alt = product.name || "Product image";
  img.loading = "lazy";
  img.className =
    "w-full h-64 md:h-full object-cover";

  // Availability overlay banner on image
  if (!product.isAvailable) {
    const unavailableBanner = document.createElement("div");
    unavailableBanner.className =
      "absolute inset-0 bg-black/40 flex items-center justify-center";
    unavailableBanner.setAttribute("aria-hidden", "true");

    const bannerText = document.createElement("span");
    bannerText.className =
      "bg-gray-800 text-white text-sm font-semibold px-4 py-2 rounded-full " +
      "uppercase tracking-wide";
    bannerText.textContent = "Unavailable";

    unavailableBanner.appendChild(bannerText);

    // Wrap image + overlay in a relative container
    const imgWrapper = document.createElement("div");
    imgWrapper.className = "relative w-full h-64 md:h-full";
    imgWrapper.appendChild(img);
    imgWrapper.appendChild(unavailableBanner);
    imageCol.appendChild(imgWrapper);
  } else {
    imageCol.appendChild(img);
  }

  // ── Details column ──────────────────────────────────────────────────────────
  const detailsCol = document.createElement("div");
  detailsCol.className =
    "md:w-1/2 p-6 sm:p-8 flex flex-col justify-between";

  const detailsTop = document.createElement("div");

  // ── Availability badge (top of details) ─────────────────────────────────────
  const availBadge = document.createElement("span");
  availBadge.className =
    "inline-block text-xs font-semibold px-3 py-1 rounded-full mb-4 " +
    (product.isAvailable
      ? "bg-green-100 text-green-800"
      : "bg-gray-200 text-gray-600");
  availBadge.textContent = product.isAvailable ? "In Stock" : "Out of Stock";
  availBadge.setAttribute(
    "aria-label",
    product.isAvailable ? "Product is available" : "Product is not available"
  );

  // ── Product name ─────────────────────────────────────────────────────────────
  const nameEl = document.createElement("h1");
  nameEl.className =
    "text-2xl sm:text-3xl font-bold text-gray-900 mb-3 leading-tight";
  nameEl.textContent = product.name;

  // ── Category tag ─────────────────────────────────────────────────────────────
  const categoryTag = document.createElement("p");
  categoryTag.className = "text-sm text-gray-500 mb-4";
  categoryTag.textContent = product.category || "";

  // ── Pricing block ────────────────────────────────────────────────────────────
  const pricingBlock = document.createElement("div");
  pricingBlock.className = "flex flex-wrap items-center gap-3 mb-4";

  // Offer price (always shown)
  const offerPriceEl = document.createElement("span");
  offerPriceEl.className =
    "text-3xl font-bold text-primary-700";
  offerPriceEl.textContent = formatPrice(product.offerPrice);
  offerPriceEl.setAttribute("aria-label", `Offer price: ${formatPrice(product.offerPrice)}`);

  pricingBlock.appendChild(offerPriceEl);

  if (hasDiscount) {
    // Original price with strikethrough
    const originalPriceEl = document.createElement("span");
    originalPriceEl.className =
      "text-lg text-gray-400 line-through";
    originalPriceEl.textContent = formatPrice(product.originalPrice);
    originalPriceEl.setAttribute(
      "aria-label",
      `Original price: ${formatPrice(product.originalPrice)}`
    );

    // Discount badge — only shown when offerPrice < originalPrice (Req 4.4)
    const discountBadge = document.createElement("span");
    discountBadge.className =
      "inline-flex items-center text-sm font-bold text-white bg-primary-600 " +
      "px-2.5 py-0.5 rounded-full";
    discountBadge.textContent = `${product.discountPercent}% OFF`;
    discountBadge.setAttribute(
      "aria-label",
      `${product.discountPercent} percent discount`
    );

    pricingBlock.appendChild(originalPriceEl);
    pricingBlock.appendChild(discountBadge);
  }

  // ── Description ──────────────────────────────────────────────────────────────
  const descriptionEl = document.createElement("p");
  descriptionEl.className =
    "text-gray-600 leading-relaxed text-sm sm:text-base mt-2";
  descriptionEl.textContent = product.description || "";

  // Assemble top section of details
  detailsTop.appendChild(availBadge);
  detailsTop.appendChild(nameEl);
  detailsTop.appendChild(categoryTag);
  detailsTop.appendChild(pricingBlock);
  detailsTop.appendChild(descriptionEl);

  // ── Contact CTA (bottom of details) ─────────────────────────────────────────
  const ctaSection = document.createElement("div");
  ctaSection.className = "mt-8";

  const whatsappUrl = buildWhatsAppUrl(product.name);

  const contactLink = document.createElement("a");
  contactLink.href = whatsappUrl;
  contactLink.target = "_blank";
  contactLink.rel = "noopener noreferrer";
  contactLink.className =
    "inline-flex items-center justify-center gap-2 w-full sm:w-auto " +
    "bg-green-500 hover:bg-green-600 active:bg-green-700 " +
    "text-white font-semibold text-base px-6 py-3 rounded-xl " +
    "shadow transition-colors focus:outline-none focus:ring-2 " +
    "focus:ring-green-400 focus:ring-offset-2";
  contactLink.setAttribute("aria-label", `Contact us about ${product.name} on WhatsApp`);

  // WhatsApp icon (SVG inline for zero dependency)
  const waIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  waIcon.setAttribute("viewBox", "0 0 24 24");
  waIcon.setAttribute("fill", "currentColor");
  waIcon.setAttribute("aria-hidden", "true");
  waIcon.setAttribute("width", "20");
  waIcon.setAttribute("height", "20");
  waIcon.innerHTML =
    '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15' +
    "-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-" +
    "1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-" +
    ".347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-" +
    "1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52" +
    ".074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149" +
    ".198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.11" +
    "8.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.19" +
    '8-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.99' +
    "8-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.6" +
    "4 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9." +
    '891 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 ' +
    "2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.00" +
    '5c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>';

  const ctaText = document.createTextNode("Contact via WhatsApp");

  contactLink.appendChild(waIcon);
  contactLink.appendChild(ctaText);

  // Wire onContact callback if provided
  if (typeof onContact === "function") {
    contactLink.addEventListener("click", (e) => {
      onContact(product, e);
    });
  }

  ctaSection.appendChild(contactLink);

  // Assemble details column
  detailsCol.appendChild(detailsTop);
  detailsCol.appendChild(ctaSection);

  // Assemble grid
  grid.appendChild(imageCol);
  grid.appendChild(detailsCol);

  // Assemble card
  card.appendChild(grid);

  // Assemble wrapper
  wrapper.appendChild(backBtn);
  wrapper.appendChild(card);

  // Assemble root
  root.appendChild(wrapper);

  return root;
}
