# Implementation Plan: Bablu Shop

## Overview

Build a fully static, no-backend web storefront using JavaScript, Vite, and Tailwind CSS. Product data lives in bundled JSON and localStorage. The app has two public catalog sections (Arts and Gifts) and a password-protected admin panel. All state is client-side; no server or database is involved.

## Tasks

- [x] 1. Project scaffold and core configuration
  - Initialise a Vite project with vanilla JavaScript
  - Install and configure Tailwind CSS
  - Install fast-check as a dev dependency
  - Create `src/` directory structure: `components/`, `store/`, `router/`, `utils/`, `data/`
  - Add `public/data/products.json` with empty array as seed file
  - Configure `vite.config.js` with base path suitable for static hosting
  - _Requirements: 1.1, 7.1, 16.1_

- [x] 2. Data models and constants
  - [x] 2.1 Define data shape constants and category lists
    - Create `src/data/categories.js` exporting `ARTS_CATEGORIES`, `GIFTS_CATEGORIES`, and `SECTION_TYPES`
    - Export `SORT_FIELDS` constant and `MAX_NAME_LENGTH`, `MAX_DESC_LENGTH`, `MAX_IMAGE_BYTES` limits
    - _Requirements: 8.1, 8.4, 8.5, 8.6, 8.7_

  - [x] 2.2 Implement utility functions
    - Create `src/utils/uuid.js`: `generateUUID()` using `crypto.randomUUID()` with `crypto.getRandomValues` fallback
    - Create `src/utils/image.js`: `encodeImageToBase64(file)` — validates MIME type and size, returns a Promise resolving to a base64 data URI
    - Create `src/utils/time.js`: `nowISO()` returning `new Date().toISOString()`
    - Create `src/utils/hash.js`: `hashCredentials(username, password)` using `crypto.subtle.digest('SHA-256', ...)`
    - _Requirements: 8.1, 8.7, 10.1, 11.4, 11.5_

  - [ ]* 2.3 Write property test for generateUUID
    - **Property 3: Product ID Uniqueness** — generate 1000 UUIDs, assert all are unique and match RFC 4122 v4 format
    - **Validates: Requirements 8.1, 8.8**

- [x] 3. Data store — read and seed
  - [x] 3.1 Implement DataStore read, seed, and persistence
    - Create `src/store/dataStore.js`
    - Implement `loadAllProducts()`: reads `bablu_shop_products` from localStorage; seeds from `data/products.json` on first load
    - Implement `persistProducts(products)`: serialises array to localStorage
    - Implement `getProduct(productId)`: returns matching product or `null`
    - Handle localStorage unavailability; fall back to in-memory state and emit a `storage-unavailable` event
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ]* 3.2 Write property test for idempotent seeding
    - **Property 8: Idempotent Seeding** — pre-populate localStorage, call `loadAllProducts()`, assert localStorage content is byte-for-byte identical after the call
    - **Validates: Requirements 7.2**

  - [x] 3.3 Implement loadProducts with filtering integration
    - Add `loadProducts(section, filters)` to DataStore: delegates to `loadAllProducts`, applies section filter, then `applyFilters`
    - _Requirements: 2.1, 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 4. Search and filter logic
  - [x] 4.1 Implement validateProductForm
    - Create `src/store/validation.js` exporting `validateProductForm(formData)` per all rules in Algorithm 7
    - Returns `String[]`; never throws
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_

  - [ ]* 4.2 Write property test for validateProductForm — whitespace name
    - **Property 17: Whitespace Name Validation** — for any string composed entirely of whitespace, assert errors array is non-empty and contains "Product name is required"
    - **Validates: Requirements 9.1**

  - [ ]* 4.3 Write property test for invalid form never persists
    - **Property 13: Invalid Form Never Persists** — for any formData that fails validation, call `addProduct` and assert localStorage contents are unchanged
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.8, 9.10**

  - [x] 4.4 Implement matchesFilters and sortProducts
    - Create `src/store/searchFilter.js`
    - Implement `matchesFilters(product, filters)`: returns `true` iff all non-null filter criteria are satisfied
    - Implement `sortProducts(products, sortBy)`: returns new sorted array without mutating original
    - Implement `applyFilters(products, filters)`: combines matchesFilters + sortProducts
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.7_

  - [ ]* 4.5 Write property test for filter soundness
    - **Property 4: Filter Soundness** — for any arbitrary query/filters combination, every returned product satisfies all active filter criteria; empty/whitespace query does not exclude products
    - **Validates: Requirements 5.1, 5.2, 6.1, 6.2, 6.3, 6.4, 6.5**

  - [ ]* 4.6 Write property test for filter monotonicity
    - **Property 5: Filter Monotonicity** — for any product list and any F2 that adds constraints to F1, assert `|results(F2)| <= |results(F1)|`
    - **Validates: Requirements 6.6**

  - [ ]* 4.7 Write property test for sort correctness
    - **Property 6: Sort Correctness** — for any non-empty product array and any valid SortField, assert returned array is correctly ordered and original array is not mutated
    - **Validates: Requirements 6.7**

  - [x] 4.8 Implement searchProducts
    - Add `searchProducts(query, filters, allProducts)` to `searchFilter.js` per Algorithm 2
    - Case-insensitive match across name, description, category; whitespace-only query acts as empty
    - _Requirements: 5.1, 5.2_

- [x] 5. DataStore write operations (admin CRUD)
  - [x] 5.1 Implement addProduct
    - Add `addProduct(formData)` to `dataStore.js` per Algorithm 3
    - Calls `validateProductForm`; throws `ValidationError` on failure
    - Calls `encodeImageToBase64` when `imageFile` is present
    - Auto-calculates `discountPercent`; generates UUID; sets timestamps
    - _Requirements: 8.1, 8.2, 8.4, 8.5, 13.1, 13.2_

  - [ ]* 5.2 Write property test for price consistency
    - **Property 1: Price Consistency** — for any valid formData, the product created by `addProduct` always has `offerPrice <= originalPrice` and `discountPercent === Math.round((1 - offerPrice / originalPrice) * 100)`
    - **Validates: Requirements 8.4, 8.5, 13.2, 14.4**

  - [ ]* 5.3 Write property test for product ID uniqueness across addProduct calls
    - **Property 3: Product ID Uniqueness** — for any sequence of N `addProduct` calls, assert no two products share an `id` and all ids are valid UUIDs
    - **Validates: Requirements 8.1, 8.8**

  - [x] 5.4 Implement updateProduct
    - Add `updateProduct(productId, changes)` to `dataStore.js` per Algorithm 4
    - Throws `NotFoundError` when productId not found; recalculates `discountPercent`; preserves `id` and `createdAt`
    - _Requirements: 8.3, 14.1, 14.2, 14.3, 14.4, 14.6_

  - [ ]* 5.5 Write property test for non-destructive edit
    - **Property 9: Non-destructive Edit** — for any valid updateProduct call, assert resulting product has identical `id` and `createdAt`, and `updatedAt >= original.updatedAt`
    - **Validates: Requirements 8.3, 14.3**

  - [x] 5.6 Implement deleteProduct
    - Add `deleteProduct(productId)` to `dataStore.js` per Algorithm 5
    - Throws `NotFoundError` when product not found; all other products remain unchanged
    - _Requirements: 15.1, 15.3, 15.4_

  - [ ]* 5.7 Write property test for deletion completeness
    - **Property 10: Deletion Completeness** — for any valid deleteProduct call, assert deleted id is absent and every other product is present and unchanged
    - **Validates: Requirements 15.1, 15.4**

  - [x] 5.8 Implement exportData and importData
    - Add `exportData()` returning JSON string of current product array
    - Add `importData(json)` replacing localStorage product array with parsed JSON
    - _Requirements: 7.5, 7.6_

  - [ ]* 5.9 Write property test for export/import round trip
    - **Property 12: Export/Import Round Trip** — for any product array, assert `importData(exportData())` produces identical product array
    - **Validates: Requirements 7.5, 7.6**

- [x] 6. Auth module
  - [x] 6.1 Implement AuthGuard — login and session management
    - Create `src/auth/authGuard.js`
    - Implement `login(username, password)` per Algorithm 6: hash credentials with `hashCredentials`, compare against stored hash, generate session token via `crypto.getRandomValues`, store session in `bablu_admin_session` localStorage key with `expiresAt`
    - Implement `logout()`: removes `bablu_admin_session` from localStorage
    - Implement `isAuthenticated()`: returns `true` iff session exists and `new Date() < new Date(session.expiresAt)`
    - Implement `getSession()`: returns parsed session or `null`
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 12.1, 12.3, 12.4_

  - [ ]* 6.2 Write property test for incorrect credentials never create session
    - **Property 18: Incorrect Credentials Never Create Session** — for any (username, password) pair not matching stored hash, assert `login` returns Failure and no session is created in localStorage
    - **Validates: Requirements 11.2**

  - [ ]* 6.3 Write property test for admin gate
    - **Property 7: Admin Gate** — for any addProduct/updateProduct/deleteProduct call with no valid session, assert AuthError is thrown and localStorage is unchanged
    - **Validates: Requirements 12.1, 12.4**

  - [x] 6.4 Implement category and image validation utilities
    - Add `isValidCategory(section, category)` to `src/utils/categories.js`
    - Add `isValidSection(section)` helper
    - _Requirements: 8.6, 9.8_

  - [ ]* 6.5 Write property test for category integrity
    - **Property 2: Category Integrity** — for any product in the DataStore, assert `product.category` is a member of the valid list for `product.section`
    - **Validates: Requirements 8.6, 9.8**

- [x] 7. Checkpoint — core logic complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Client-side router
  - [x] 8.1 Implement Router
    - Create `src/router/router.js`
    - Parse `window.location.hash` or `window.location.pathname` to resolve active route
    - Implement `navigate(path)`, `getCurrentRoute()`, `onRouteChange(handler)`
    - Wire `popstate` and `hashchange` events
    - Protect `/admin/*` routes: if `!isAuthenticated()` redirect to `/admin/login`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 12.2_

  - [ ]* 8.2 Write property test for unauthenticated admin redirect
    - **Property 14: Unauthenticated Admin Redirect** — for any /admin/* path accessed without a valid session, assert redirect to /admin/login occurs and no admin content is rendered
    - **Validates: Requirements 1.4, 12.1, 12.2**

- [x] 9. UI components — public catalog
  - [x] 9.1 Implement ProductCard component
    - Create `src/components/ProductCard.js` exporting `renderProductCard(product)` returning an HTML string / DOM element
    - Show image, name, offer price, availability badge
    - Show strikethrough original price and discount badge when `offerPrice < originalPrice`
    - Use `loading="lazy"` on the `<img>` element
    - _Requirements: 2.6, 3.1, 3.2, 3.3, 3.4_

  - [ ]* 9.2 Write property test for ProductCard renders required fields
    - **Property 15: ProductCard Renders All Required Fields** — for any valid Product, assert rendered HTML contains name, offer price, and availability; when `offerPrice < originalPrice`, also contains strikethrough and discount badge
    - **Validates: Requirements 3.1, 3.2, 3.3**

  - [x] 9.3 Implement ProductDetailView component
    - Create `src/components/ProductDetailView.js` exporting `renderProductDetail(product, onBack, onContact)` 
    - Display all fields: name, description, image, originalPrice, offerPrice, discountPercent, isAvailable, and contact CTA
    - Hide discount badge when `offerPrice === originalPrice`
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 9.4 Write property test for ProductDetailView contains all fields
    - **Property 16: ProductDetailView Contains All Fields** — for any valid Product, assert rendered HTML contains name, description, image src, prices, discount, availability, and contact link
    - **Validates: Requirements 4.1, 4.2**

  - [x] 9.5 Implement CatalogPage component
    - Create `src/components/CatalogPage.js`
    - Render section-specific category tabs, search input (debounced 300 ms), filter/sort controls, and responsive product grid
    - Wire category tab clicks → `loadProducts`, search input → `searchProducts`, filter changes → `applyFilters`
    - Show no-results message with clear-filters button when grid is empty
    - _Requirements: 2.1, 2.2, 2.3, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 16.2, 16.3, 17.1_

- [x] 10. UI components — admin panel
  - [x] 10.1 Implement LoginPage component
    - Create `src/components/admin/LoginPage.js`
    - Render username/password form; call `login()` on submit
    - Display "Invalid username or password" on auth failure
    - Display validation error for empty username/password without attempting credential check
    - On success, call `router.navigate('/admin/dashboard')`
    - _Requirements: 11.1, 11.2, 11.3_

  - [x] 10.2 Implement ProductForm component
    - Create `src/components/admin/ProductForm.js`
    - Render add/edit form with all Product fields, section selector, category selector (filtered by section), image upload
    - Call `validateProductForm` on submit; highlight invalid fields and display per-field error messages
    - Encode new image file via `encodeImageToBase64`; preserve existing image when no new file is selected
    - _Requirements: 9.1–9.10, 10.1, 10.2, 10.3, 10.4, 10.5, 13.1, 13.2, 13.3, 14.1, 14.2, 14.5_

  - [x] 10.3 Implement AdminDashboard component
    - Create `src/components/admin/AdminDashboard.js`
    - List all products with section label, edit and delete action buttons
    - Edit: fetch product, pre-fill ProductForm; on save call `updateProduct`
    - Delete: show confirmation dialog; on confirm call `deleteProduct`
    - Handle `NotFoundError` from store: show "Product not found. It may have already been deleted." and refresh list
    - Show logout button; on click call `logout()` then navigate to `/admin/login`
    - Show success notifications on add/edit/delete
    - _Requirements: 12.3, 13.3, 14.1, 14.5, 14.6, 15.1, 15.2, 15.3, 17.2_

- [x] 11. Error handling and storage fallback
  - [x] 11.1 Implement storage availability detection and global error banner
    - Create `src/utils/storage.js` with `isStorageAvailable()` helper
    - On app init, detect localStorage unavailability; emit event and render a top-of-page banner: "Your browser doesn't support local storage. Some features may not work."
    - Wrap localStorage reads during app load in try/catch; display error banner and initialise with empty product list on failure
    - _Requirements: 7.4, 17.3_

  - [x] 11.2 Implement session expiry redirect and message
    - In router's `/admin/*` guard, when session is expired call `logout()`, navigate to `/admin/login`, and pass query param or state for the "Session expired. Please log in again." message
    - Render the message on the LoginPage when the param is present
    - _Requirements: 12.2_

- [x] 12. Wiring: app entry point and layout
  - [x] 12.1 Create app entry point and responsive shell layout
    - Create `src/main.js` as Vite entry point
    - Initialise DataStore (seed check), Router, and AuthGuard
    - Render shared shell: site header with section nav links and admin link, main content area
    - Register router handler that mounts the correct component into the main content area for each route:
      - `/` → landing page showing both sections
      - `/bablu-arts` → `CatalogPage` with `section="arts"`
      - `/bablu-gifts` → `CatalogPage` with `section="gifts"`
      - `/product/:id` → `ProductDetailView`
      - `/admin/login` → `LoginPage`
      - `/admin/dashboard` → `AdminDashboard` (guarded)
    - Apply Tailwind responsive layout classes for 320 px–2560 px support
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 16.1, 16.4_

  - [x] 12.2 Create bundled seed data file
    - Populate `public/data/products.json` with representative sample products for both sections covering all categories
    - _Requirements: 7.1_

  - [ ]* 12.3 Write property test for image validity
    - **Property 11: Image Validity** — for any product in the DataStore after addProduct/updateProduct, assert `image` field matches `data:image/[type];base64,[data]` pattern or is a non-empty URL string
    - **Validates: Requirements 8.7, 10.1**

- [x] 13. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties using fast-check
- Unit tests validate specific examples and edge cases
- The design used pseudocode; all implementation uses **JavaScript** (Vite + Tailwind CSS)
- Credentials hash should be computed once offline and embedded as a constant — never stored as plaintext

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1"] },
    { "id": 1, "tasks": ["2.2"] },
    { "id": 2, "tasks": ["2.3", "6.4"] },
    { "id": 3, "tasks": ["3.1", "4.1", "4.4"] },
    { "id": 4, "tasks": ["3.2", "3.3", "4.2", "4.3", "4.5", "4.6", "4.7", "4.8"] },
    { "id": 5, "tasks": ["5.1", "5.4", "5.6", "5.8", "6.1"] },
    { "id": 6, "tasks": ["5.2", "5.3", "5.5", "5.7", "5.9", "6.2", "6.3", "6.5"] },
    { "id": 7, "tasks": ["8.1", "11.1"] },
    { "id": 8, "tasks": ["8.2", "11.2"] },
    { "id": 9, "tasks": ["9.1", "9.3", "10.1", "10.2"] },
    { "id": 10, "tasks": ["9.2", "9.4", "9.5", "10.3"] },
    { "id": 11, "tasks": ["12.1", "12.2"] },
    { "id": 12, "tasks": ["12.3"] }
  ]
}
```
