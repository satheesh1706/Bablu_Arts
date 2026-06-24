/**
 * @file CatalogPage.js
 * @description Public catalog page for a given section (arts or gifts).
 *
 * Requirements: 2.1, 2.2, 2.3, 5.3, 5.4, 5.5, 6.1–6.7, 16.2, 16.3, 17.1
 */

import { ARTS_CATEGORIES, GIFTS_CATEGORIES, SORT_FIELDS } from '../data/categories.js';
import { loadProducts, loadAllProducts } from '../store/dataStore.js';
import { searchProducts, applyFilters } from '../store/searchFilter.js';
import { renderProductCard } from './ProductCard.js';
import { navigate, ROUTES } from '../router/router.js';

// Synchronous helper — returns whatever is currently in the in-memory cache
// filtered to the given section. Used by renderGrid so it always shows the
// latest data without an async call.
function loadAllProductsSync(section) {
  // Access the module-level cache via the exported getter
  // We import loadAllProducts above; the cache is updated by persistProducts.
  // The simplest approach: read directly from localStorage for freshness.
  try {
    const raw = localStorage.getItem('bablu_shop_products');
    if (raw) {
      const all = JSON.parse(raw);
      return section ? all.filter(p => p.section === section) : all;
    }
  } catch (_) {}
  return [];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getSectionConfig(section) {
  if (section === 'arts') {
    return { title: 'Bablu Arts & Stickering', categories: ARTS_CATEGORIES };
  }
  return { title: 'Bablu Gifts', categories: GIFTS_CATEGORIES };
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Render the catalog page for a section into the given container.
 *
 * @param {HTMLElement} container
 * @param {'arts'|'gifts'} section
 */
export async function renderCatalogPage(container, section) {
  const { title, categories } = getSectionConfig(section);

  // State
  let allProducts = [];
  let activeCategory = null; // null = All
  let searchQuery = '';
  let filters = { sortBy: SORT_FIELDS.NAME };

  // ── Skeleton while loading ───────────────────────────────────────────────
  container.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <div class="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6"></div>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        ${Array(8).fill('<div class="aspect-square bg-gray-200 rounded-2xl animate-pulse"></div>').join('')}
      </div>
    </div>
  `;

  // Fetch products
  try {
    allProducts = await loadProducts(section, null);
  } catch (err) {
    container.innerHTML = `<p class="text-center text-red-500 py-12">Failed to load products. Please try again.</p>`;
    return;
  }

  // ── Build full page ───────────────────────────────────────────────────────
  container.innerHTML = '';

  const page = document.createElement('div');
  page.className = 'max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8';

  // Title
  const titleEl = document.createElement('h1');
  titleEl.className = 'text-2xl sm:text-3xl font-bold text-gray-900 mb-4';
  titleEl.textContent = title;
  page.appendChild(titleEl);

  // ── Category tabs ────────────────────────────────────────────────────────
  const tabsWrapper = document.createElement('div');
  tabsWrapper.className = 'overflow-x-auto pb-1 mb-4';

  const tabsRow = document.createElement('div');
  tabsRow.className = 'flex gap-2 min-w-max';

  const allTab = makeTab('All', activeCategory === null);
  allTab.addEventListener('click', () => {
    activeCategory = null;
    updateTabHighlight(tabsRow, null);
    renderGrid();
  });
  tabsRow.appendChild(allTab);

  categories.forEach(cat => {
    const tab = makeTab(cat, false);
    tab.dataset.cat = cat;
    tab.addEventListener('click', () => {
      activeCategory = cat;
      updateTabHighlight(tabsRow, cat);
      renderGrid();
    });
    tabsRow.appendChild(tab);
  });

  tabsWrapper.appendChild(tabsRow);
  page.appendChild(tabsWrapper);

  // ── Search bar ────────────────────────────────────────────────────────────
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.placeholder = 'Search products...';
  searchInput.className = [
    'w-full rounded-xl border border-gray-300 px-4 py-2 text-sm mb-4',
    'focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400',
  ].join(' ');

  const debouncedSearch = debounce((val) => {
    searchQuery = val;
    renderGrid();
  }, 300);

  searchInput.addEventListener('input', () => debouncedSearch(searchInput.value));
  page.appendChild(searchInput);

  // ── Filter bar ────────────────────────────────────────────────────────────
  const filterBar = document.createElement('div');
  filterBar.className = 'flex flex-wrap gap-3 items-center mb-4';

  // Min price
  const minPriceInput = makeNumberInput('Min price ₹', 'min-price');
  const maxPriceInput = makeNumberInput('Max price ₹', 'max-price');

  // Has discount
  const discountCheck = makeCheckbox('Discounted only', 'has-discount');

  // Available only
  const availCheck = makeCheckbox('Available only', 'avail-only');

  // Sort
  const sortSelect = document.createElement('select');
  sortSelect.className = 'text-sm rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400';
  [
    { value: SORT_FIELDS.NAME, label: 'Name A–Z' },
    { value: SORT_FIELDS.PRICE_ASC, label: 'Price: Low to High' },
    { value: SORT_FIELDS.PRICE_DESC, label: 'Price: High to Low' },
    { value: SORT_FIELDS.DISCOUNT, label: 'Biggest Discount' },
  ].forEach(({ value, label }) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    sortSelect.appendChild(opt);
  });
  sortSelect.value = SORT_FIELDS.NAME;

  const onChange = () => {
    filters = {
      minPrice: minPriceInput.value ? parseFloat(minPriceInput.value) : null,
      maxPrice: maxPriceInput.value ? parseFloat(maxPriceInput.value) : null,
      hasDiscount: discountCheck.checked ? true : null,
      isAvailable: availCheck.checked ? true : null,
      sortBy: sortSelect.value,
    };
    renderGrid();
  };

  [minPriceInput, maxPriceInput].forEach(i => i.addEventListener('input', onChange));
  [discountCheck, availCheck].forEach(c => c.addEventListener('change', onChange));
  sortSelect.addEventListener('change', onChange);

  filterBar.appendChild(wrapLabel('Min ₹', minPriceInput));
  filterBar.appendChild(wrapLabel('Max ₹', maxPriceInput));
  filterBar.appendChild(wrapInline(discountCheck, 'Discounted only'));
  filterBar.appendChild(wrapInline(availCheck, 'Available only'));
  filterBar.appendChild(sortSelect);

  page.appendChild(filterBar);

  // ── Product grid ─────────────────────────────────────────────────────────
  const grid = document.createElement('div');
  grid.id = 'catalog-grid';
  grid.className = 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4';
  page.appendChild(grid);

  container.appendChild(page);

  // ── Initial render ────────────────────────────────────────────────────────
  renderGrid();

  // ── Helpers ───────────────────────────────────────────────────────────────

  function renderGrid() {
    grid.innerHTML = '';

    // Always read from the live cache so edits made in the admin panel reflect immediately
    const liveProducts = loadAllProductsSync(section);

    // Section filter is already applied; apply category here
    let base = activeCategory
      ? liveProducts.filter(p => p.category === activeCategory)
      : liveProducts;

    let results;
    if (searchQuery.trim() !== '') {
      results = searchProducts(searchQuery, { ...filters }, base);
    } else {
      results = applyFilters(base, filters);
    }

    if (results.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'col-span-full flex flex-col items-center py-16 gap-4 text-center';
      empty.innerHTML = `
        <p class="text-gray-500 text-base">No products found. Try adjusting your search or filters.</p>
        <button id="clear-filters-btn" class="text-sm text-indigo-600 underline hover:text-indigo-800">Clear Filters</button>
      `;
      empty.querySelector('#clear-filters-btn').addEventListener('click', clearFilters);
      grid.appendChild(empty);
      return;
    }

    results.forEach(product => {
      const card = renderProductCard(product);
      grid.appendChild(card);
    });
  }

  function clearFilters() {
    searchInput.value = '';
    searchQuery = '';
    minPriceInput.value = '';
    maxPriceInput.value = '';
    discountCheck.checked = false;
    availCheck.checked = false;
    sortSelect.value = SORT_FIELDS.NAME;
    activeCategory = null;
    filters = { sortBy: SORT_FIELDS.NAME };
    updateTabHighlight(tabsRow, null);
    renderGrid();
  }
}

// ── DOM helpers ─────────────────────────────────────────────────────────────

function makeTab(label, active) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = label;
  btn.dataset.label = label;
  btn.className = tabClass(active);
  return btn;
}

function tabClass(active) {
  return [
    'px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap',
    active
      ? 'bg-indigo-600 text-white border-indigo-600'
      : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400',
  ].join(' ');
}

function updateTabHighlight(tabsRow, activeCat) {
  tabsRow.querySelectorAll('button').forEach(btn => {
    const isActive = activeCat === null
      ? btn.dataset.label === 'All'
      : btn.dataset.cat === activeCat;
    btn.className = tabClass(isActive);
  });
}

function makeNumberInput(placeholder, id) {
  const input = document.createElement('input');
  input.type = 'number';
  input.id = id;
  input.min = '0';
  input.placeholder = placeholder;
  input.className = 'w-24 text-sm rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400';
  return input;
}

function makeCheckbox(label, id) {
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.id = id;
  cb.className = 'w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-400';
  return cb;
}

function wrapLabel(label, input) {
  const w = document.createElement('div');
  w.className = 'flex flex-col gap-0.5';
  const lbl = document.createElement('label');
  lbl.className = 'text-xs text-gray-500';
  lbl.setAttribute('for', input.id);
  lbl.textContent = label;
  w.appendChild(lbl);
  w.appendChild(input);
  return w;
}

function wrapInline(checkbox, label) {
  const w = document.createElement('label');
  w.className = 'flex items-center gap-2 text-sm text-gray-700 cursor-pointer';
  w.appendChild(checkbox);
  const span = document.createElement('span');
  span.textContent = label;
  w.appendChild(span);
  return w;
}
