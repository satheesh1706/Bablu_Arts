/**
 * @file main.js
 * @description Bablu Shop — app entry point and shell layout.
 *
 * Requirements: 1.1–1.6, 16.1, 16.4
 */

import './style.css';

import { initStorageMonitor } from './utils/storage.js';
import { initRouter, onRouteChange } from './router/router.js';
import { loadAllProducts, getProduct } from './store/dataStore.js';

import { renderLoginPage } from './components/admin/LoginPage.js';
import { renderProductDetail } from './components/ProductDetailView.js';
import { renderCatalogPage } from './components/CatalogPage.js';
import { renderAdminDashboard } from './components/admin/AdminDashboard.js';

// ---------------------------------------------------------------------------
// 1. Storage monitor — must run before any localStorage access
// ---------------------------------------------------------------------------
initStorageMonitor();

// ---------------------------------------------------------------------------
// 2. Shell layout
// ---------------------------------------------------------------------------

function renderShell() {
  document.getElementById('app').innerHTML = `
    <div class="min-h-screen flex flex-col bg-gray-50">

      <!-- Header -->
      <header class="bg-white shadow-sm sticky top-0 z-40">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          <!-- Logo -->
          <a href="#/" class="flex items-center gap-2 text-xl font-bold text-indigo-700 hover:text-indigo-900 transition-colors">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="28" height="28" rx="6" fill="#4f46e5"/>
              <text x="5" y="21" font-size="16" font-family="Arial" font-weight="bold" fill="white">B</text>
            </svg>
            Bablu Shop
          </a>

          <!-- Desktop nav -->
          <nav class="hidden sm:flex items-center gap-1" aria-label="Main navigation">
            <a data-navlink="arts" href="#/bablu-arts"
              class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors">
              Arts & Stickering
            </a>
            <a data-navlink="gifts" href="#/bablu-gifts"
              class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors">
              Gifts
            </a>
            <a data-navlink="admin" href="#/admin/dashboard"
              class="ml-2 px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
              Admin
            </a>
          </nav>

          <!-- Mobile hamburger -->
          <button id="mobile-menu-btn" class="sm:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Open navigation menu" aria-expanded="false">
            <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
        </div>

        <!-- Mobile nav drawer -->
        <div id="mobile-nav" class="hidden sm:hidden border-t border-gray-100 bg-white px-4 pb-3">
          <a href="#/bablu-arts" class="block py-2 text-sm font-medium text-gray-700 hover:text-indigo-700">Arts & Stickering</a>
          <a href="#/bablu-gifts" class="block py-2 text-sm font-medium text-gray-700 hover:text-indigo-700">Gifts</a>
          <a href="#/admin/dashboard" class="block py-2 text-sm font-medium text-gray-700 hover:text-indigo-700">Admin</a>
        </div>
      </header>

      <!-- Main content -->
      <main id="main-content" class="flex-1 w-full" aria-live="polite"></main>

      <!-- Footer -->
      <footer class="bg-white border-t border-gray-200 mt-8">
        <div class="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          © ${new Date().getFullYear()} Bablu Shop · All Rights Reserved
        </div>
      </footer>
    </div>
  `;

  // Mobile menu toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  menuBtn?.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('hidden');
    menuBtn.setAttribute('aria-expanded', String(!open));
  });

  // Close mobile nav on link click
  mobileNav?.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => mobileNav.classList.add('hidden'))
  );
}

// ---------------------------------------------------------------------------
// 3. Landing page
// ---------------------------------------------------------------------------

function renderLandingPage(container) {
  container.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">

      <!-- Hero -->
      <div class="text-center mb-12">
        <h1 class="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
          Welcome to <span class="text-indigo-600">Bablu Shop</span>
        </h1>
        <p class="text-lg text-gray-600 max-w-xl mx-auto">
          High-quality banners, signage, stickering, and personalised gifts delivered to you.
        </p>
      </div>

      <!-- Section cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">

        <button onclick="window.location.hash='/bablu-arts'"
          class="group text-left rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer border-0 p-0 bg-transparent w-full">
          <div class="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 flex flex-col gap-3">
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <svg width="24" height="24" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold text-white">Bablu Arts & Stickering</h2>
              <p class="text-indigo-100 text-sm mt-1">Banners, lighting boards, number plates, and custom stickering.</p>
            </div>
            <span class="text-white text-sm font-medium group-hover:underline mt-2">Browse Arts →</span>
          </div>
        </button>

        <button onclick="window.location.hash='/bablu-gifts'"
          class="group text-left rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer border-0 p-0 bg-transparent w-full">
          <div class="bg-gradient-to-br from-pink-500 to-rose-600 p-8 flex flex-col gap-3">
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <svg width="24" height="24" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4"/>
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold text-white">Bablu Gifts</h2>
              <p class="text-pink-100 text-sm mt-1">Personalised mugs, t-shirts, photo frames, clocks, and more.</p>
            </div>
            <span class="text-white text-sm font-medium group-hover:underline mt-2">Browse Gifts →</span>
          </div>
        </button>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// 4. Product detail page wrapper
// ---------------------------------------------------------------------------

async function renderProductDetailPage(container, productId) {
  container.innerHTML = '<div class="flex justify-center py-16"><div class="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>';

  try {
    await loadAllProducts(); // ensure cache is warm
    const product = getProduct(productId);

    if (!product) {
      container.innerHTML = `
        <div class="max-w-xl mx-auto px-4 py-16 text-center">
          <p class="text-gray-500 text-lg mb-4">Product not found.</p>
          <button onclick="history.back()" class="text-indigo-600 underline text-sm">Go back</button>
        </div>
      `;
      return;
    }

    const detailEl = renderProductDetail(product, () => history.back());
    container.innerHTML = '';
    container.appendChild(detailEl);
  } catch (err) {
    container.innerHTML = `<p class="text-center text-red-500 py-12">Failed to load product.</p>`;
  }
}

// ---------------------------------------------------------------------------
// 5. Not-found page
// ---------------------------------------------------------------------------

function renderNotFound(container) {
  container.innerHTML = `
    <div class="max-w-md mx-auto px-4 py-16 text-center">
      <h2 class="text-4xl font-bold text-gray-300 mb-4">404</h2>
      <p class="text-gray-500 mb-6">Page not found.</p>
      <a href="#/" class="text-indigo-600 underline text-sm">Back to home</a>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// 6. Nav highlight helper
// ---------------------------------------------------------------------------

function highlightNav(routeName) {
  document.querySelectorAll('[data-navlink]').forEach(el => {
    el.classList.remove('bg-indigo-50', 'text-indigo-700', 'font-semibold');
  });
  const map = { 'bablu-arts': 'arts', 'bablu-gifts': 'gifts', 'admin-dashboard': 'admin', 'admin-login': 'admin' };
  const key = map[routeName];
  if (key) {
    document.querySelector(`[data-navlink="${key}"]`)?.classList.add('bg-indigo-50', 'text-indigo-700', 'font-semibold');
  }
}

// ---------------------------------------------------------------------------
// 7. Route handler
// ---------------------------------------------------------------------------

onRouteChange(async (route) => {
  const mainEl = document.getElementById('main-content');
  if (!mainEl) return;

  mainEl.innerHTML = ''; // clear previous content
  highlightNav(route.name);

  try {
    switch (route.name) {
      case 'home':
        renderLandingPage(mainEl);
        break;

      case 'bablu-arts':
        await renderCatalogPage(mainEl, 'arts');
        break;

      case 'bablu-gifts':
        await renderCatalogPage(mainEl, 'gifts');
        break;

      case 'product-detail':
        await renderProductDetailPage(mainEl, route.params.id);
        break;

      case 'admin-login':
        renderLoginPage(mainEl, route.query);
        break;

      case 'admin-dashboard':
        await renderAdminDashboard(mainEl);
        break;

      default:
        renderNotFound(mainEl);
    }
  } catch (err) {
    console.error('[Router] Page render error:', err);
    mainEl.innerHTML = `
      <div class="max-w-xl mx-auto px-4 py-16 text-center">
        <h2 class="text-xl font-semibold text-red-600 mb-2">Something went wrong</h2>
        <p class="text-gray-500 text-sm mb-4">${err?.message || 'Unknown error'}</p>
        <a href="#/" class="text-indigo-600 underline text-sm">Back to home</a>
      </div>
    `;
  }
});

// ---------------------------------------------------------------------------
// 8. Boot — order matters: shell first, then handlers, then router
// ---------------------------------------------------------------------------

// Render the persistent shell (header/footer) so #main-content exists
renderShell();

// Pre-warm the product cache in the background (non-blocking)
loadAllProducts().catch(() => {});

// Start the router LAST — it reads #main-content which must exist first
initRouter();
