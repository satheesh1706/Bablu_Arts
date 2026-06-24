# Requirements Document

## Introduction

Bablu Shop is a fully static, web-based storefront application serving two business divisions — **Bablu Arts and Stickering** and **Bablu Gifts**. The application has no backend or database; all product data is persisted in browser localStorage and seeded from bundled JSON files, making it deployable to static hosts (Vercel, Netlify, GitHub Pages). It provides a customer-facing product catalog with browsing, searching, and filtering capabilities, and a password-protected admin panel for product and category management. The system is fully responsive across desktop, tablet, and mobile viewports.

---

## Glossary

- **System**: The Bablu Shop web application as a whole.
- **Router**: The client-side routing component that maps URL paths to page components without full page reload.
- **Catalog**: The public-facing product listing page for a given section.
- **DataStore**: The central data access layer that reads from and writes to localStorage, and seeds initial data from bundled JSON files.
- **SearchFilter**: The component responsible for in-memory search and multi-criteria filtering of products.
- **AdminPanel**: The password-protected dashboard for managing products across both sections.
- **AuthGuard**: The component that protects admin routes and manages session validation.
- **ProductCard**: The compact UI component that displays a single product's summary in the catalog grid.
- **ProductDetailView**: The full-screen view for a single product's complete details.
- **Product**: A data record representing a single item for sale, belonging to one section and one category.
- **Section**: One of the two business divisions — "arts" (Bablu Arts and Stickering) or "gifts" (Bablu Gifts).
- **Category**: A subcategory within a Section (e.g., "Lighting Boards", "Mug Printing").
- **FilterOptions**: A data structure holding all active filter and sort criteria for a product query.
- **ProductFormData**: The data submitted via the admin product add/edit form.
- **Session**: An authenticated admin session record stored in localStorage with a token and expiry timestamp.
- **AppState**: The top-level localStorage schema containing all products and the current admin session.
- **SortField**: One of four sort modes — "name", "price_asc", "price_desc", "discount".
- **UUID**: A RFC 4122-compliant universally unique identifier used as a product ID.
- **Base64 Data URI**: An image encoded as a base64 string prefixed with `data:image/[type];base64,`.

---

## Requirements

### Requirement 1: Application Routing and Navigation

**User Story:** As a visitor, I want to navigate between the store sections and admin panel without full page reloads, so that I get a fast, app-like browsing experience.

#### Acceptance Criteria

1. WHEN a visitor navigates to the root URL, THE Router SHALL render the default landing page showing both store sections.
2. WHEN a visitor navigates to `/bablu-arts`, THE Router SHALL render the Catalog page for the "arts" section.
3. WHEN a visitor navigates to `/bablu-gifts`, THE Router SHALL render the Catalog page for the "gifts" section.
4. WHEN a visitor navigates to any `/admin/*` route without a valid session, THE AuthGuard SHALL redirect the visitor to `/admin/login`.
5. WHEN a route change occurs, THE Router SHALL update the page without a full browser reload.
6. THE Router SHALL expose a `navigate(path)` function that any component can invoke to trigger client-side navigation.

---

### Requirement 2: Public Product Catalog

**User Story:** As a customer, I want to browse products organized by section and category, so that I can discover items relevant to my needs.

#### Acceptance Criteria

1. WHEN the Catalog page renders for a section, THE Catalog SHALL display all available products for that section in a responsive grid.
2. WHEN the Catalog page renders, THE Catalog SHALL display section-specific category tabs corresponding to the valid categories for that section.
3. WHEN a customer selects a category tab, THE Catalog SHALL update the product grid to show only products belonging to that category.
4. WHEN a customer clicks a ProductCard, THE Router SHALL navigate to the ProductDetailView for the selected product.
5. THE Catalog SHALL remain fully usable at all viewport widths from 320 px to 2560 px without requiring horizontal scrolling.
6. WHEN the Catalog renders product images, THE Catalog SHALL use lazy loading (`loading="lazy"`) to avoid blocking the initial render.

---

### Requirement 3: Product Card Display

**User Story:** As a customer, I want to see key product information at a glance on each product card, so that I can quickly compare products before clicking through.

#### Acceptance Criteria

1. WHEN a ProductCard is rendered, THE ProductCard SHALL display the product image, name, offer price, and availability status.
2. WHEN a product has an `offerPrice` strictly less than `originalPrice`, THE ProductCard SHALL display the original price with a strikethrough and a discount percentage badge.
3. WHEN a product is not available (`isAvailable = false`), THE ProductCard SHALL display a visual indicator communicating unavailability.
4. THE ProductCard SHALL render a valid base64 data URI or URL string as the product image source.

---

### Requirement 4: Product Detail View

**User Story:** As a customer, I want to view the full details of a product including description and contact options, so that I can make an informed purchase inquiry.

#### Acceptance Criteria

1. WHEN a ProductDetailView renders, THE ProductDetailView SHALL display the product name, full description, image, original price, offer price, discount percentage, and availability status.
2. WHEN the ProductDetailView renders, THE ProductDetailView SHALL display a contact call-to-action (WhatsApp link or contact page link).
3. WHEN a customer activates the back action in ProductDetailView, THE Router SHALL navigate back to the Catalog page the customer came from.
4. WHEN a product's `offerPrice` equals `originalPrice`, THE ProductDetailView SHALL display the price without a discount badge.

---

### Requirement 5: Product Search

**User Story:** As a customer, I want to search for products by name, description, or category, so that I can quickly find what I am looking for.

#### Acceptance Criteria

1. WHEN a customer enters a search query, THE SearchFilter SHALL return all products whose name, description, or category contains the query string (case-insensitive).
2. WHEN a customer enters a search query composed entirely of whitespace, THE SearchFilter SHALL treat it as an empty query and return all products without filtering by text.
3. WHEN a customer clears the search input, THE Catalog SHALL restore the full (unfiltered by search) product list.
4. WHEN a search query produces no matching products, THE Catalog SHALL display a message indicating no results were found and offer a way to clear the search.
5. THE SearchFilter SHALL debounce the search input handler by at least 300 ms to prevent excessive re-renders.

---

### Requirement 6: Product Filtering and Sorting

**User Story:** As a customer, I want to filter and sort products by category, price range, discount, and availability, so that I can narrow down the list to products that suit my criteria.

#### Acceptance Criteria

1. WHEN a customer applies a category filter, THE SearchFilter SHALL return only products whose `category` matches the selected category.
2. WHEN a customer applies a price range filter with `minPrice` and/or `maxPrice`, THE SearchFilter SHALL return only products whose `offerPrice` falls within the specified range.
3. WHEN a customer applies a discount filter, THE SearchFilter SHALL return only products where `discountPercent` is greater than zero.
4. WHEN a customer applies an availability filter, THE SearchFilter SHALL return only products where `isAvailable` matches the selected value.
5. WHEN multiple filters are applied simultaneously, THE SearchFilter SHALL return only products satisfying all active filter criteria.
6. WHEN adding additional filter constraints to an existing filtered result, THE SearchFilter SHALL not increase the count of returned products.
7. WHEN a customer selects a sort mode, THE SearchFilter SHALL return products ordered according to the selected SortField: "name" (alphabetical ascending), "price_asc" (offerPrice ascending), "price_desc" (offerPrice descending), or "discount" (discountPercent descending).

---

### Requirement 7: Data Persistence and Seeding

**User Story:** As a system operator, I want product data to persist across browser sessions and be pre-populated from bundled JSON on first load, so that the store is operational without any manual setup.

#### Acceptance Criteria

1. WHEN the application loads for the first time and localStorage contains no product data, THE DataStore SHALL seed localStorage from the bundled `data/products.json` file.
2. WHEN the application loads and localStorage already contains product data, THE DataStore SHALL not overwrite or re-seed the existing data.
3. WHEN any write operation (add, update, or delete) completes successfully, THE DataStore SHALL immediately persist the updated product array to localStorage.
4. WHEN localStorage is unavailable or the storage quota is exceeded, THE System SHALL display a banner informing the customer that local storage is unsupported and fall back to in-memory state for the session.
5. THE DataStore SHALL expose an `exportData()` function that returns the full product array as a JSON string.
6. THE DataStore SHALL expose an `importData(json)` function that replaces the current product array in localStorage with the parsed contents of the provided JSON string.

---

### Requirement 8: Product Data Model and Validation

**User Story:** As a developer, I want all products to conform to a strict data model with validated fields, so that data integrity is maintained across the application.

#### Acceptance Criteria

1. THE DataStore SHALL assign each new product a unique UUID v4 identifier at creation time.
2. WHEN a product is created or updated, THE DataStore SHALL store `createdAt` and `updatedAt` as ISO 8601 timestamp strings.
3. WHEN a product is updated, THE DataStore SHALL preserve the original `createdAt` value and refresh `updatedAt` to the current time.
4. FOR ALL products in the store, THE DataStore SHALL enforce that `offerPrice` is less than or equal to `originalPrice`.
5. FOR ALL products in the store, THE DataStore SHALL enforce that `discountPercent` equals `Math.round((1 - offerPrice / originalPrice) * 100)`.
6. FOR ALL products in the store, THE DataStore SHALL enforce that `category` belongs to the valid category set for the product's `section`.
7. FOR ALL products in the store, THE DataStore SHALL enforce that the `image` field is a non-empty base64 data URI or a non-empty URL string.
8. THE DataStore SHALL ensure that no two products share the same `id` at any point.

---

### Requirement 9: Product Form Validation

**User Story:** As an admin, I want the product form to validate all inputs before saving, so that only valid product data is persisted.

#### Acceptance Criteria

1. WHEN an admin submits a product form with an empty or whitespace-only name, THE AdminPanel SHALL reject the submission and display "Product name is required".
2. WHEN an admin submits a product form with a name exceeding 120 characters, THE AdminPanel SHALL reject the submission and display "Product name must be 120 characters or fewer".
3. WHEN an admin submits a product form with a description exceeding 1000 characters, THE AdminPanel SHALL reject the submission and display "Description must be 1000 characters or fewer".
4. WHEN an admin submits a product form with an `originalPrice` of zero or less, THE AdminPanel SHALL reject the submission and display "Original price must be greater than zero".
5. WHEN an admin submits a product form with an `offerPrice` of zero or less, THE AdminPanel SHALL reject the submission and display "Offer price must be greater than zero".
6. WHEN an admin submits a product form with an `offerPrice` greater than `originalPrice`, THE AdminPanel SHALL reject the submission and display "Offer price cannot exceed original price".
7. WHEN an admin submits a product form with an invalid or missing section, THE AdminPanel SHALL reject the submission and display "Invalid section".
8. WHEN an admin submits a product form with a category that does not belong to the selected section, THE AdminPanel SHALL reject the submission and display "Category is not valid for the selected section".
9. WHEN a product form submission fails validation, THE AdminPanel SHALL highlight each invalid field with a visual indicator and display its specific error message below the field.
10. WHEN a product form submission fails validation, THE AdminPanel SHALL not persist any data to localStorage.

---

### Requirement 10: Image Upload

**User Story:** As an admin, I want to upload product images and have them stored as base64 data URIs, so that images are bundled with the product data and available offline.

#### Acceptance Criteria

1. WHEN an admin uploads an image file, THE AdminPanel SHALL encode the file to a base64 data URI using the file's MIME type.
2. WHEN an admin uploads a file whose MIME type does not start with "image/", THE AdminPanel SHALL reject the file and display "Please upload an image file smaller than 2 MB".
3. WHEN an admin uploads a file whose size exceeds 2 MB (2,097,152 bytes), THE AdminPanel SHALL reject the file and display "Please upload an image file smaller than 2 MB".
4. WHEN an admin edits an existing product without uploading a new image, THE AdminPanel SHALL preserve the existing image from the stored product.
5. IF an image upload is rejected, THEN THE AdminPanel SHALL preserve the previously stored image for the product being edited.

---

### Requirement 11: Admin Authentication

**User Story:** As an admin, I want to log in with a username and password, so that product management is protected from unauthorized access.

#### Acceptance Criteria

1. WHEN an admin submits the login form with a valid username and password combination, THE AuthGuard SHALL create a session token, store the session in localStorage, and redirect the admin to the admin dashboard.
2. WHEN an admin submits the login form with an incorrect username or password, THE AuthGuard SHALL display "Invalid username or password" without indicating which field is wrong, and SHALL NOT create a session.
3. WHEN an admin submits the login form with an empty username or empty password, THE AuthGuard SHALL display a validation error and SHALL NOT attempt credential verification.
4. THE AuthGuard SHALL store admin credentials as a hash; plaintext credentials SHALL NOT be stored in source code or localStorage.
5. THE AuthGuard SHALL generate session tokens using `crypto.getRandomValues` to ensure sufficient randomness.
6. WHEN a session is created, THE AuthGuard SHALL store an expiry timestamp (`expiresAt`) in the session record in localStorage.

---

### Requirement 12: Admin Session Management

**User Story:** As an admin, I want my session to expire after inactivity and be clearable on logout, so that unauthorized access is prevented if I leave my browser open.

#### Acceptance Criteria

1. WHEN an admin accesses any `/admin/*` route, THE AuthGuard SHALL verify that a session exists in localStorage and that the current time is before `session.expiresAt`.
2. WHEN an admin accesses any `/admin/*` route with an expired session, THE AuthGuard SHALL redirect to `/admin/login` and display "Session expired. Please log in again."
3. WHEN an admin clicks the logout action, THE AuthGuard SHALL remove the session record from localStorage and redirect to `/admin/login`.
4. WHILE an admin session is valid, THE AdminPanel SHALL remain accessible on all `/admin/*` routes without requiring re-authentication.

---

### Requirement 13: Admin Product Management — Add

**User Story:** As an admin, I want to add new products to the catalog, so that customers can see the latest offerings.

#### Acceptance Criteria

1. WHEN an admin submits a valid product form for a new product, THE AdminPanel SHALL call `addProduct` which creates a new Product record and persists it to localStorage.
2. WHEN a new product is added, THE DataStore SHALL auto-calculate `discountPercent` from `originalPrice` and `offerPrice`; the value submitted in the form SHALL NOT override this calculation.
3. WHEN a new product is added successfully, THE AdminPanel SHALL display a success notification and update the product list to include the new product.

---

### Requirement 14: Admin Product Management — Edit

**User Story:** As an admin, I want to edit existing product details, so that I can keep the catalog accurate and up to date.

#### Acceptance Criteria

1. WHEN an admin clicks the edit action on a product, THE AdminPanel SHALL pre-fill the product form with the existing product data.
2. WHEN an admin submits valid changes to an existing product, THE AdminPanel SHALL call `updateProduct` which updates the product in localStorage.
3. WHEN a product is updated, THE DataStore SHALL preserve the original `id` and `createdAt` values.
4. WHEN a product is updated, THE DataStore SHALL recalculate `discountPercent` from the new `originalPrice` and `offerPrice`.
5. WHEN a product update completes successfully, THE AdminPanel SHALL display a success notification and reflect the updated values in the product list.
6. WHEN `updateProduct` is called with a `productId` that does not exist in the DataStore, THE DataStore SHALL raise a NotFoundError and THE AdminPanel SHALL display "Product not found. It may have already been deleted."

---

### Requirement 15: Admin Product Management — Delete

**User Story:** As an admin, I want to delete products from the catalog, so that outdated or discontinued items are removed.

#### Acceptance Criteria

1. WHEN an admin confirms the deletion of a product, THE AdminPanel SHALL call `deleteProduct` which removes the product from localStorage.
2. WHEN a product is deleted successfully, THE AdminPanel SHALL remove the product from the displayed list and show a success notification.
3. WHEN `deleteProduct` is called with a `productId` that does not exist in the DataStore, THE DataStore SHALL raise a NotFoundError and THE AdminPanel SHALL display "Product not found. It may have already been deleted."
4. WHEN a product is deleted, THE DataStore SHALL leave all other products unchanged.

---

### Requirement 16: Responsive Layout

**User Story:** As a customer, I want to use the store on any device — phone, tablet, or desktop — so that I can browse and inquire about products regardless of screen size.

#### Acceptance Criteria

1. THE System SHALL render all primary customer-facing actions (browse products, search, view product detail, contact) at viewport widths from 320 px to 2560 px without requiring horizontal scrolling.
2. WHEN the viewport width is below 768 px, THE Catalog SHALL render in a single-column or two-column product grid.
3. WHEN the viewport width is 768 px or above, THE Catalog SHALL render in a multi-column product grid with at least three columns.
4. THE AdminPanel SHALL be usable at viewport widths from 320 px to 2560 px.

---

### Requirement 17: No-Results and Error States

**User Story:** As a customer, I want clear feedback when my search or filter returns no results, so that I understand the situation and know how to adjust.

#### Acceptance Criteria

1. WHEN a search or filter operation returns zero products, THE Catalog SHALL display "No products found. Try adjusting your search or filters." and present a control to clear all active filters.
2. WHEN the admin panel encounters a product not found during edit or delete, THE AdminPanel SHALL refresh the product list to reflect the current state from localStorage.
3. WHEN a localStorage read fails during application load, THE System SHALL display an error banner and load with an empty product list rather than crashing.
