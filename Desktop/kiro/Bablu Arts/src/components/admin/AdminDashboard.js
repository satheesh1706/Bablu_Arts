/**
 * @file AdminDashboard.js
 * @description Admin dashboard component — product list with add/edit/delete.
 *
 * Requirements: 12.3, 13.3, 14.1, 14.5, 14.6, 15.1, 15.2, 15.3, 17.2
 */

import { loadAllProducts, addProduct, updateProduct, deleteProduct } from '../../store/dataStore.js';
import { NotFoundError } from '../../store/errors.js';
import { logout } from '../../auth/authGuard.js';
import { navigate, ROUTES } from '../../router/router.js';
import { renderProductForm } from './ProductForm.js';

// ---------------------------------------------------------------------------
// Toast helper
// ---------------------------------------------------------------------------

function showToast(container, message, type = 'success') {
  const existing = container.querySelector('#admin-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'admin-toast';
  toast.setAttribute('role', 'alert');
  const base = 'fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-opacity duration-300';
  toast.className = base + (type === 'success' ? ' bg-green-600' : ' bg-red-600');
  toast.textContent = message;

  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; }, 2700);
  setTimeout(() => { toast.remove(); }, 3000);
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Render the admin dashboard into container.
 *
 * @param {HTMLElement} container
 */
export async function renderAdminDashboard(container) {
  container.innerHTML = '<div class="flex justify-center py-16"><div class="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>';

  let products = [];
  try {
    products = await loadAllProducts();
  } catch (err) {
    container.innerHTML = `<p class="text-center text-red-500 py-12">Failed to load products.</p>`;
    return;
  }

  renderDashboard(container, products);
}

function renderDashboard(container, products) {
  container.innerHTML = '';

  const page = document.createElement('div');
  page.className = 'max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8';

  // ── Header ───────────────────────────────────────────────────────────────
  const header = document.createElement('div');
  header.className = 'flex flex-wrap items-center justify-between gap-3 mb-6';

  const title = document.createElement('h1');
  title.className = 'text-2xl font-bold text-gray-900';
  title.textContent = 'Admin Dashboard';

  const actions = document.createElement('div');
  actions.className = 'flex gap-3';

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors';
  addBtn.textContent = '+ Add Product';
  addBtn.addEventListener('click', () => showForm(container, null, products));

  const logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.className = 'bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors';
  logoutBtn.textContent = 'Logout';
  logoutBtn.addEventListener('click', () => {
    logout();
    navigate(ROUTES.ADMIN_LOGIN);
  });

  actions.appendChild(addBtn);
  actions.appendChild(logoutBtn);
  header.appendChild(title);
  header.appendChild(actions);
  page.appendChild(header);

  // ── Product count ─────────────────────────────────────────────────────────
  const countEl = document.createElement('p');
  countEl.className = 'text-sm text-gray-500 mb-4';
  countEl.textContent = `${products.length} product${products.length !== 1 ? 's' : ''} total`;
  page.appendChild(countEl);

  // ── Product table ─────────────────────────────────────────────────────────
  if (products.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'text-center text-gray-500 py-16';
    empty.textContent = 'No products yet. Click "+ Add Product" to get started.';
    page.appendChild(empty);
  } else {
    // Desktop table
    const tableWrap = document.createElement('div');
    tableWrap.className = 'hidden md:block bg-white rounded-xl shadow overflow-hidden';

    const table = document.createElement('table');
    table.className = 'w-full text-sm text-left border-collapse';

    const thead = document.createElement('thead');
    thead.className = 'bg-gray-50 text-xs text-gray-500 uppercase tracking-wide';
    thead.innerHTML = `
      <tr>
        <th class="px-4 py-3 w-16">Image</th>
        <th class="px-4 py-3">Name</th>
        <th class="px-4 py-3">Section</th>
        <th class="px-4 py-3">Category</th>
        <th class="px-4 py-3">Price</th>
        <th class="px-4 py-3">Status</th>
        <th class="px-4 py-3 text-right">Actions</th>
      </tr>
    `;
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    tbody.className = 'divide-y divide-gray-100';

    products.forEach(product => {
      tbody.appendChild(makeTableRow(product, container, products));
    });

    table.appendChild(tbody);
    tableWrap.appendChild(table);
    page.appendChild(tableWrap);

    // Mobile cards
    const mobileList = document.createElement('div');
    mobileList.className = 'md:hidden flex flex-col gap-3';
    products.forEach(product => {
      mobileList.appendChild(makeMobileCard(product, container, products));
    });
    page.appendChild(mobileList);
  }

  container.appendChild(page);
}

function makeTableRow(product, container, products) {
  const tr = document.createElement('tr');
  tr.className = 'hover:bg-gray-50';

  const sectionLabel = product.section === 'arts' ? 'Arts' : 'Gifts';
  const availability = product.isAvailable
    ? '<span class="text-green-600 font-medium">Available</span>'
    : '<span class="text-gray-400">Unavailable</span>';

  tr.innerHTML = `
    <td class="px-4 py-3">
      <img src="${product.image}" alt="${product.name}" class="w-12 h-12 rounded-lg object-cover bg-gray-100" loading="lazy" />
    </td>
    <td class="px-4 py-3 font-medium text-gray-800 max-w-[160px] truncate">${product.name}</td>
    <td class="px-4 py-3 text-gray-600">${sectionLabel}</td>
    <td class="px-4 py-3 text-gray-600 max-w-[140px] truncate">${product.category}</td>
    <td class="px-4 py-3 text-gray-800">₹${product.offerPrice.toLocaleString('en-IN')}</td>
    <td class="px-4 py-3">${availability}</td>
    <td class="px-4 py-3 text-right space-x-3">
      <button data-action="edit" data-id="${product.id}" class="text-indigo-600 hover:text-indigo-800 font-medium">Edit</button>
      <button data-action="delete" data-id="${product.id}" class="text-red-500 hover:text-red-700 font-medium">Delete</button>
    </td>
  `;

  tr.querySelector('[data-action="edit"]').addEventListener('click', () =>
    showForm(container, product, products));
  tr.querySelector('[data-action="delete"]').addEventListener('click', () =>
    handleDelete(product.id, container));

  return tr;
}

function makeMobileCard(product, container, products) {
  const card = document.createElement('div');
  card.className = 'bg-white rounded-xl shadow p-4 flex gap-3 items-start';

  card.innerHTML = `
    <img src="${product.image}" alt="${product.name}" class="w-16 h-16 rounded-lg object-cover bg-gray-100 shrink-0" loading="lazy" />
    <div class="flex-1 min-w-0">
      <p class="font-semibold text-gray-800 truncate">${product.name}</p>
      <p class="text-xs text-gray-500">${product.section === 'arts' ? 'Arts' : 'Gifts'} · ${product.category}</p>
      <p class="text-sm font-medium text-indigo-700 mt-1">₹${product.offerPrice.toLocaleString('en-IN')}</p>
      <p class="text-xs mt-0.5 ${product.isAvailable ? 'text-green-600' : 'text-gray-400'}">${product.isAvailable ? 'Available' : 'Unavailable'}</p>
    </div>
    <div class="flex flex-col gap-1 shrink-0">
      <button data-action="edit" class="text-xs text-indigo-600 hover:text-indigo-800 font-medium">Edit</button>
      <button data-action="delete" class="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
    </div>
  `;

  card.querySelector('[data-action="edit"]').addEventListener('click', () =>
    showForm(container, product, products));
  card.querySelector('[data-action="delete"]').addEventListener('click', () =>
    handleDelete(product.id, container));

  return card;
}

// ── Form view ────────────────────────────────────────────────────────────────

function showForm(container, product, _products) {
  container.innerHTML = '';

  const page = document.createElement('div');
  page.className = 'max-w-2xl mx-auto px-4 py-6 sm:px-6';

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'mb-4 text-sm text-indigo-600 hover:text-indigo-800 underline';
  backBtn.textContent = '← Back to dashboard';
  backBtn.addEventListener('click', () => renderAdminDashboard(container));

  const formEl = renderProductForm(product, async (formData) => {
    try {
      if (product) {
        await updateProduct(product.id, formData);
        showToast(container, 'Product updated successfully!');
      } else {
        await addProduct(formData);
        showToast(container, 'Product added successfully!');
      }
      await renderAdminDashboard(container);
    } catch (err) {
      if (err instanceof NotFoundError) {
        showToast(container, 'Product not found. It may have already been deleted.', 'error');
        await renderAdminDashboard(container);
      } else {
        throw err; // let ProductForm show the error
      }
    }
  }, () => renderAdminDashboard(container));

  page.appendChild(backBtn);
  page.appendChild(formEl);
  container.appendChild(page);
}

// ── Delete handler ────────────────────────────────────────────────────────────

async function handleDelete(productId, container) {
  if (!window.confirm('Are you sure you want to delete this product? This cannot be undone.')) {
    return;
  }
  try {
    await deleteProduct(productId);
    showToast(container, 'Product deleted successfully!');
    await renderAdminDashboard(container);
  } catch (err) {
    if (err instanceof NotFoundError) {
      showToast(container, 'Product not found. It may have already been deleted.', 'error');
      await renderAdminDashboard(container);
    } else {
      showToast(container, 'Failed to delete product. Please try again.', 'error');
    }
  }
}
