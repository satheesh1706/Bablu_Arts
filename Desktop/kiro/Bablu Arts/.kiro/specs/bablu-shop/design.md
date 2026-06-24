# Design Document: Bablu Shop

## Overview

Bablu Shop is a web-based storefront application serving two business divisions — **Bablu Arts and Stickering** and **Bablu Gifts**. It is a fully static, no-database application where product data is persisted in JSON files or browser localStorage, making it deployable to static hosts such as Vercel, Netlify, or GitHub Pages. The application provides a customer-facing catalog with browsing, searching, and filtering capabilities, and a password-protected admin panel for product and category management.

The system is split into two logical layers: a **public-facing store** that any visitor can use, and an **admin panel** accessible only to authenticated administrators. All state is managed client-side using localStorage and bundled JSON data files — there is no backend API or database.

Both business sections share the same product data model, UI component library, and admin workflow, differing only in their product categories. The application is fully responsive and functions across desktop, tablet, and mobile viewports.

---

## Architecture

```mermaid
graph TD
    subgraph Browser
        UI[Public Store UI]
        AdminUI[Admin Panel UI]
        Router[Client-Side Router]
        Store[State Store - localStorage]
        JSON[Bundled JSON Data Files]
    end

    subgraph Static Host
        Assets[Static Assets - HTML/CSS/JS/Images]
    end

    User -->|visits| Assets
    Assets --> Router
    Router -->|public routes| UI
    Router -->|/admin routes| AdminUI
    UI --> Store
    AdminUI --> Store
    Store --> JSON
    JSON --> Store
```

---

## Sequence Diagrams

### Customer: Browse and View Product

```mermaid
sequenceDiagram
    participant U as Customer
    participant Router as Client Router
    participant Catalog as Catalog Component
    participant Store as Data Store

    U->>Router: Navigate to /bablu-arts or /bablu-gifts
    Router->>Catalog: Render catalog page with section context
    Catalog->>Store: loadProducts(section, filters)
    Store-->>Catalog: Product[]
    Catalog-->>U: Render product grid with pricing

    U->>Catalog: Click product card
    Catalog->>Store: getProduct(productId)
    Store-->>Catalog: Product details
    Catalog-->>U: Render product detail view
```

### Customer: Search and Filter

```mermaid
sequenceDiagram
    participant U as Customer
    participant Search as Search/Filter Component
    participant Store as Data Store

    U->>Search: Enter search term or select category/price filter
    Search->>Store: searchProducts(query, filters)
    Store-->>Search: Filtered Product[]
    Search-->>U: Updated product grid
```

### Admin: Add New Product

```mermaid
sequenceDiagram
    participant A as Admin
    participant Auth as Auth Guard
    participant AdminPanel as Admin Panel
    participant Store as Data Store
    participant FileHandler as Image Handler

    A->>Auth: Submit credentials
    Auth-->>A: Set session token in localStorage
    A->>AdminPanel: Navigate to Add Product form
    A->>AdminPanel: Fill product details + upload image
    AdminPanel->>FileHandler: encodeImageToBase64(file)
    FileHandler-->>AdminPanel: base64 string
    AdminPanel->>Store: addProduct(productData)
    Store-->>AdminPanel: Updated Product[]
    AdminPanel-->>A: Success notification + updated list
```

### Admin: Edit / Delete Product

```mermaid
sequenceDiagram
    participant A as Admin
    participant AdminPanel as Admin Panel
    participant Store as Data Store

    A->>AdminPanel: Click Edit on product
    AdminPanel->>Store: getProduct(productId)
    Store-->>AdminPanel: Product data pre-filled in form
    A->>AdminPanel: Modify fields, submit
    AdminPanel->>Store: updateProduct(productId, changes)
    Store-->>AdminPanel: Updated Product[]
    AdminPanel-->>A: Success notification

    A->>AdminPanel: Click Delete on product
    AdminPanel->>Store: deleteProduct(productId)
    Store-->>AdminPanel: Removed from Product[]
    AdminPanel-->>A: Product removed from list
```

---

## Components and Interfaces

### Component 1: Router

**Purpose**: Handles client-side navigation between pages without full page reload.

**Interface**:
```pascal
INTERFACE Router
  navigate(path: String): VOID
  getCurrentRoute(): Route
  onRouteChange(handler: Function): VOID
END INTERFACE
```

**Responsibilities**:
- Parse URL hash or path to determine active page
- Render the appropriate top-level component
- Protect `/admin/*` routes behind auth guard

---

### Component 2: Catalog Page

**Purpose**: Displays the product grid for a given section (Arts or Gifts), with category tabs, search, and filters.

**Interface**:
```pascal
INTERFACE CatalogPage
  render(section: SectionType, filters: FilterOptions): VOID
  onCategoryChange(category: String): VOID
  onSearchChange(query: String): VOID
  onFilterChange(filters: FilterOptions): VOID
END INTERFACE
```

**Responsibilities**:
- Display section-specific category tabs
- Render product cards in a responsive grid
- Invoke search/filter logic on user input
- Link each card to its product detail view

---

### Component 3: Product Card

**Purpose**: Compact display of a single product showing image, name, pricing, and discount badge.

**Interface**:
```pascal
INTERFACE ProductCard
  render(product: Product): VOID
  onClick(productId: String): VOID
END INTERFACE
```

**Responsibilities**:
- Display product image (base64 or URL)
- Show original price with strikethrough when discount applies
- Show offer price and discount percentage badge
- Show availability status indicator

---

### Component 4: Product Detail View

**Purpose**: Full-screen view of a product with complete details and contact call-to-action.

**Interface**:
```pascal
INTERFACE ProductDetailView
  render(product: Product): VOID
  onBack(): VOID
  onContactClick(): VOID
END INTERFACE
```

**Responsibilities**:
- Display full product description
- Show all pricing information
- Provide contact link (WhatsApp or contact page)
- Support back navigation

---

### Component 5: Admin Panel

**Purpose**: Password-protected dashboard for managing products across both sections.

**Interface**:
```pascal
INTERFACE AdminPanel
  renderDashboard(): VOID
  renderProductForm(product: Product OR NULL): VOID
  onSave(product: ProductFormData): VOID
  onDelete(productId: String): VOID
  onLogout(): VOID
END INTERFACE
```

**Responsibilities**:
- List all products with edit/delete actions per section
- Provide add/edit form with image upload
- Validate form inputs before saving
- Persist changes to localStorage

---

### Component 6: Auth Guard

**Purpose**: Protects admin routes from unauthenticated access.

**Interface**:
```pascal
INTERFACE AuthGuard
  login(username: String, password: String): AuthResult
  logout(): VOID
  isAuthenticated(): Boolean
  getSession(): Session OR NULL
END INTERFACE
```

**Responsibilities**:
- Validate credentials against hardcoded or config-stored values
- Store session token in localStorage
- Redirect unauthenticated users to login page
- Expire sessions after inactivity timeout

---

### Component 7: Data Store

**Purpose**: Central data access layer that reads/writes product data to localStorage and seeds from JSON files.

**Interface**:
```pascal
INTERFACE DataStore
  loadProducts(section: SectionType, filters: FilterOptions): Product[]
  getProduct(productId: String): Product OR NULL
  addProduct(data: ProductFormData): Product
  updateProduct(productId: String, changes: ProductFormData): Product
  deleteProduct(productId: String): VOID
  searchProducts(query: String, filters: FilterOptions): Product[]
  exportData(): JSON
  importData(json: JSON): VOID
END INTERFACE
```

**Responsibilities**:
- Seed localStorage from bundled JSON on first load
- All CRUD operations persist to localStorage
- Search and filter logic executes in-memory
- Export/import for admin backup/restore

---

### Component 8: Search & Filter

**Purpose**: Provides real-time product search and multi-criteria filtering.

**Interface**:
```pascal
INTERFACE SearchFilter
  search(query: String, products: Product[]): Product[]
  filter(options: FilterOptions, products: Product[]): Product[]
  applyAll(query: String, options: FilterOptions, products: Product[]): Product[]
END INTERFACE
```

**Responsibilities**:
- Case-insensitive text search across name and description
- Filter by category, price range, discount presence, and availability
- Combine search and filter in a single pass for performance

---

## Data Models

### Model 1: Product

```pascal
STRUCTURE Product
  id: String                   -- UUID, auto-generated
  section: SectionType         -- "arts" OR "gifts"
  category: String             -- must be valid for the section
  name: String                 -- non-empty, max 120 chars
  description: String          -- max 1000 chars
  image: String                -- base64 data URI or relative URL
  originalPrice: Number        -- positive number, in INR
  offerPrice: Number           -- positive number <= originalPrice
  discountPercent: Number      -- 0-100, auto-calculated or manual
  isAvailable: Boolean         -- availability status
  createdAt: String            -- ISO 8601 timestamp
  updatedAt: String            -- ISO 8601 timestamp
END STRUCTURE
```

**Validation Rules**:
- `id` must be unique across all products
- `name` must be non-empty and <= 120 characters
- `offerPrice` must be <= `originalPrice`
- `discountPercent` = Math.round((1 - offerPrice / originalPrice) * 100)
- `category` must belong to the valid set for the given `section`
- `image` must be a valid base64 data URI or non-empty URL string

---

### Model 2: SectionType

```pascal
ENUMERATION SectionType
  ARTS = "arts"
  GIFTS = "gifts"
END ENUMERATION
```

---

### Model 3: Category

```pascal
STRUCTURE CategoryConfig
  section: SectionType
  categories: String[]
END STRUCTURE

-- Arts section categories
ARTS_CATEGORIES = [
  "Banner Printing - Normal Banner",
  "Banner Printing - High-Quality Banner",
  "Lighting Boards",
  "Number Plates",
  "Stickering",
  "Backlit Boards"
]

-- Gifts section categories
GIFTS_CATEGORIES = [
  "Toys",
  "Key Chains",
  "Photo Frames",
  "Gifts",
  "Wall Clocks",
  "Mug Printing",
  "T-Shirt Printing",
  "Wedding Cards"
]
```

---

### Model 4: FilterOptions

```pascal
STRUCTURE FilterOptions
  section: SectionType OR NULL
  category: String OR NULL
  minPrice: Number OR NULL
  maxPrice: Number OR NULL
  hasDiscount: Boolean OR NULL
  isAvailable: Boolean OR NULL
  sortBy: SortField           -- "name" | "price_asc" | "price_desc" | "discount"
END STRUCTURE
```

---

### Model 5: ProductFormData

```pascal
STRUCTURE ProductFormData
  section: SectionType
  category: String
  name: String
  description: String
  imageFile: File OR NULL      -- raw file input for new uploads
  imageUrl: String OR NULL     -- existing image reference for edits
  originalPrice: Number
  offerPrice: Number
  discountPercent: Number
  isAvailable: Boolean
END STRUCTURE
```

---

### Model 6: AuthResult

```pascal
STRUCTURE AuthResult
  VARIANT Success
    token: String
    expiresAt: String
  END VARIANT
  VARIANT Failure
    error: String
  END VARIANT
END STRUCTURE
```

---

### Model 7: Session

```pascal
STRUCTURE Session
  token: String
  expiresAt: String
  adminUsername: String
END STRUCTURE
```

---

### Model 8: AppState (localStorage schema)

```pascal
STRUCTURE AppState
  products: Product[]          -- all products, both sections
  adminSession: Session OR NULL
  lastUpdated: String          -- ISO 8601
END STRUCTURE
```

---

## Algorithmic Pseudocode

### Algorithm 1: Load and Seed Products

```pascal
ALGORITHM loadProducts(section, filters)
  INPUT: section of type SectionType OR NULL, filters of type FilterOptions
  OUTPUT: products of type Product[]

BEGIN
  raw ← localStorage.getItem("bablu_shop_products")

  IF raw IS NULL THEN
    seedData ← importJSON("data/products.json")
    localStorage.setItem("bablu_shop_products", JSON.stringify(seedData))
    allProducts ← seedData
  ELSE
    allProducts ← JSON.parse(raw)
  END IF

  IF section IS NOT NULL THEN
    allProducts ← allProducts WHERE product.section = section
  END IF

  RETURN applyFilters(allProducts, filters)
END
```

**Preconditions:**
- localStorage is available in the browser environment
- `data/products.json` exists as a bundled asset
- `filters` is a valid FilterOptions object (fields may be null)

**Postconditions:**
- Returns array (may be empty, never null)
- If localStorage was empty, it is seeded exactly once
- Result contains only products matching `section` (if provided) and all active filters

---

### Algorithm 2: Search Products

```pascal
ALGORITHM searchProducts(query, filters, allProducts)
  INPUT: query of type String, filters of type FilterOptions, allProducts of type Product[]
  OUTPUT: results of type Product[]

BEGIN
  normalizedQuery ← LOWERCASE(TRIM(query))
  results ← []

  FOR each product IN allProducts DO
    -- INVARIANT: results contains only products that matched all prior checks

    IF normalizedQuery IS NOT EMPTY THEN
      nameMatch ← CONTAINS(LOWERCASE(product.name), normalizedQuery)
      descMatch ← CONTAINS(LOWERCASE(product.description), normalizedQuery)
      catMatch  ← CONTAINS(LOWERCASE(product.category), normalizedQuery)

      IF NOT (nameMatch OR descMatch OR catMatch) THEN
        CONTINUE
      END IF
    END IF

    IF NOT matchesFilters(product, filters) THEN
      CONTINUE
    END IF

    results.APPEND(product)
  END FOR

  RETURN sortProducts(results, filters.sortBy)
END
```

**Preconditions:**
- `allProducts` is a non-null array (may be empty)
- `query` is a string (may be empty)
- `filters.sortBy` is one of: "name", "price_asc", "price_desc", "discount"

**Postconditions:**
- Returns sorted, filtered subset of `allProducts`
- Every returned product satisfies all active filter criteria
- Empty `query` does not exclude any products from filter step

**Loop Invariant:**
- At the start of each iteration, `results` contains exactly the products from prior iterations that matched all criteria

---

### Algorithm 3: Add Product

```pascal
ALGORITHM addProduct(formData)
  INPUT: formData of type ProductFormData
  OUTPUT: newProduct of type Product

BEGIN
  errors ← validateProductForm(formData)

  IF errors IS NOT EMPTY THEN
    RAISE ValidationError(errors)
  END IF

  encodedImage ← NULL

  IF formData.imageFile IS NOT NULL THEN
    encodedImage ← encodeImageToBase64(formData.imageFile)
  ELSE IF formData.imageUrl IS NOT NULL THEN
    encodedImage ← formData.imageUrl
  ELSE
    RAISE ValidationError(["Image is required"])
  END IF

  discountPercent ← ROUND((1 - formData.offerPrice / formData.originalPrice) * 100)

  newProduct ← Product {
    id: generateUUID(),
    section: formData.section,
    category: formData.category,
    name: TRIM(formData.name),
    description: TRIM(formData.description),
    image: encodedImage,
    originalPrice: formData.originalPrice,
    offerPrice: formData.offerPrice,
    discountPercent: discountPercent,
    isAvailable: formData.isAvailable,
    createdAt: NOW_ISO(),
    updatedAt: NOW_ISO()
  }

  allProducts ← loadAllProducts()
  allProducts.APPEND(newProduct)
  persistProducts(allProducts)

  RETURN newProduct
END
```

**Preconditions:**
- Admin session is authenticated (checked by caller)
- `formData.originalPrice` > 0
- `formData.offerPrice` > 0 AND <= `formData.originalPrice`
- `formData.section` is a valid SectionType
- `formData.category` is valid for the given section

**Postconditions:**
- New product appears in localStorage with a unique `id`
- `discountPercent` is derived from prices, not taken from form input directly
- `createdAt` and `updatedAt` are set to current time

---

### Algorithm 4: Update Product

```pascal
ALGORITHM updateProduct(productId, changes)
  INPUT: productId of type String, changes of type ProductFormData
  OUTPUT: updated of type Product

BEGIN
  allProducts ← loadAllProducts()
  index ← FIND index WHERE allProducts[index].id = productId

  IF index IS NULL THEN
    RAISE NotFoundError("Product not found: " + productId)
  END IF

  errors ← validateProductForm(changes)

  IF errors IS NOT EMPTY THEN
    RAISE ValidationError(errors)
  END IF

  existing ← allProducts[index]

  IF changes.imageFile IS NOT NULL THEN
    newImage ← encodeImageToBase64(changes.imageFile)
  ELSE
    newImage ← existing.image
  END IF

  discountPercent ← ROUND((1 - changes.offerPrice / changes.originalPrice) * 100)

  updated ← Product {
    id: existing.id,
    section: changes.section,
    category: changes.category,
    name: TRIM(changes.name),
    description: TRIM(changes.description),
    image: newImage,
    originalPrice: changes.originalPrice,
    offerPrice: changes.offerPrice,
    discountPercent: discountPercent,
    isAvailable: changes.isAvailable,
    createdAt: existing.createdAt,
    updatedAt: NOW_ISO()
  }

  allProducts[index] ← updated
  persistProducts(allProducts)

  RETURN updated
END
```

**Preconditions:**
- `productId` refers to an existing product
- Admin session is authenticated
- `changes` passes validation

**Postconditions:**
- `createdAt` is preserved from the original product
- `updatedAt` is refreshed to current time
- All other fields reflect the new values from `changes`

---

### Algorithm 5: Delete Product

```pascal
ALGORITHM deleteProduct(productId)
  INPUT: productId of type String
  OUTPUT: VOID

BEGIN
  allProducts ← loadAllProducts()
  initialCount ← LENGTH(allProducts)

  allProducts ← allProducts WHERE product.id ≠ productId

  IF LENGTH(allProducts) = initialCount THEN
    RAISE NotFoundError("Product not found: " + productId)
  END IF

  persistProducts(allProducts)
END
```

**Preconditions:**
- `productId` is a non-empty string
- Admin session is authenticated

**Postconditions:**
- Product with matching `id` no longer exists in localStorage
- All other products are unchanged
- If no product matched, raises NotFoundError

---

### Algorithm 6: Admin Login

```pascal
ALGORITHM login(username, password)
  INPUT: username of type String, password of type String
  OUTPUT: result of type AuthResult

BEGIN
  IF TRIM(username) IS EMPTY OR TRIM(password) IS EMPTY THEN
    RETURN Failure("Username and password are required")
  END IF

  storedHash ← getAdminCredentialHash()
  inputHash  ← hashCredentials(username, password)

  IF inputHash ≠ storedHash THEN
    RETURN Failure("Invalid username or password")
  END IF

  token      ← generateSessionToken()
  expiresAt  ← NOW_ISO() + SESSION_DURATION_HOURS

  session ← Session {
    token: token,
    expiresAt: expiresAt,
    adminUsername: username
  }

  localStorage.setItem("bablu_admin_session", JSON.stringify(session))

  RETURN Success(token, expiresAt)
END
```

**Preconditions:**
- `username` and `password` are strings (may be empty — handled explicitly)
- Admin credentials hash is stored in app config

**Postconditions:**
- On success: session stored in localStorage with expiry timestamp
- On failure: no session created, error message returned
- Credentials never stored in plaintext; only compared via hash

---

### Algorithm 7: Validate Product Form

```pascal
ALGORITHM validateProductForm(formData)
  INPUT: formData of type ProductFormData
  OUTPUT: errors of type String[]

BEGIN
  errors ← []

  IF TRIM(formData.name) IS EMPTY THEN
    errors.APPEND("Product name is required")
  ELSE IF LENGTH(formData.name) > 120 THEN
    errors.APPEND("Product name must be 120 characters or fewer")
  END IF

  IF LENGTH(formData.description) > 1000 THEN
    errors.APPEND("Description must be 1000 characters or fewer")
  END IF

  IF formData.originalPrice <= 0 THEN
    errors.APPEND("Original price must be greater than zero")
  END IF

  IF formData.offerPrice <= 0 THEN
    errors.APPEND("Offer price must be greater than zero")
  ELSE IF formData.offerPrice > formData.originalPrice THEN
    errors.APPEND("Offer price cannot exceed original price")
  END IF

  IF NOT isValidSection(formData.section) THEN
    errors.APPEND("Invalid section")
  ELSE IF NOT isValidCategory(formData.section, formData.category) THEN
    errors.APPEND("Category is not valid for the selected section")
  END IF

  RETURN errors
END
```

**Preconditions:**
- `formData` is a non-null object

**Postconditions:**
- Returns an empty array when all fields are valid
- Returns one or more descriptive error messages when validation fails
- Does NOT throw; errors are returned for the caller to display

**Loop Invariants:** N/A (no loops)

---

## Key Functions with Formal Specifications

### Function: matchesFilters(product, filters)

```pascal
FUNCTION matchesFilters(product: Product, filters: FilterOptions): Boolean
```

**Preconditions:**
- `product` is a non-null Product object
- `filters` is a non-null FilterOptions object (individual fields may be null)

**Postconditions:**
- Returns `true` if and only if the product satisfies ALL non-null filter criteria
- A null filter field means "no constraint on this dimension"
- Does not mutate `product` or `filters`

---

### Function: sortProducts(products, sortBy)

```pascal
FUNCTION sortProducts(products: Product[], sortBy: SortField): Product[]
```

**Preconditions:**
- `products` is a non-null array (may be empty)
- `sortBy` is one of: "name", "price_asc", "price_desc", "discount"

**Postconditions:**
- Returns a new sorted array; original array is not mutated
- "name" → alphabetical ascending by product name
- "price_asc" → ascending by offerPrice
- "price_desc" → descending by offerPrice
- "discount" → descending by discountPercent

---

### Function: encodeImageToBase64(file)

```pascal
FUNCTION encodeImageToBase64(file: File): String
```

**Preconditions:**
- `file` is a valid File object
- `file.type` starts with "image/"
- `file.size` <= MAX_IMAGE_SIZE_BYTES (e.g., 2 MB)

**Postconditions:**
- Returns a base64 data URI string: `"data:image/[type];base64,[data]"`
- Does not mutate `file`
- Raises an error if file is not a supported image type or exceeds size limit

---

### Function: generateUUID()

```pascal
FUNCTION generateUUID(): String
```

**Preconditions:** None

**Postconditions:**
- Returns a RFC 4122-compliant UUID v4 string
- Each call returns a unique value with overwhelming probability

---

### Function: isValidCategory(section, category)

```pascal
FUNCTION isValidCategory(section: SectionType, category: String): Boolean
```

**Preconditions:**
- `section` is a valid SectionType ("arts" or "gifts")
- `category` is a string

**Postconditions:**
- Returns `true` if and only if `category` exists in the allowed list for `section`
- Case-sensitive comparison

---

## Example Usage

### Customer browsing the Arts section and filtering by category

```pascal
SEQUENCE
  -- On page load
  allProducts ← loadProducts("arts", FilterOptions { sortBy: "name" })
  DISPLAY renderCatalogGrid(allProducts, ARTS_CATEGORIES)

  -- User clicks "Lighting Boards" category tab
  filters ← FilterOptions { section: "arts", category: "Lighting Boards", sortBy: "name" }
  filtered ← loadProducts("arts", filters)
  DISPLAY renderCatalogGrid(filtered, ARTS_CATEGORIES)

  -- User types "neon" in the search bar
  results ← searchProducts("neon", filters, filtered)
  DISPLAY renderCatalogGrid(results, ARTS_CATEGORIES)
END SEQUENCE
```

### Admin adding a new product in the Gifts section

```pascal
SEQUENCE
  -- Admin logs in
  result ← login("admin", "password123")

  IF result IS Failure THEN
    DISPLAY result.error
  ELSE
    STORE result.token IN localStorage AS "bablu_admin_session"
    NAVIGATE to "/admin/products"
  END IF

  -- Admin fills the form
  formData ← ProductFormData {
    section: "gifts",
    category: "Mug Printing",
    name: "Custom Photo Mug",
    description: "Personalized ceramic mug with your photo",
    imageFile: selectedFile,
    originalPrice: 350,
    offerPrice: 249,
    isAvailable: TRUE
  }

  newProduct ← addProduct(formData)
  DISPLAY "Product added: " + newProduct.name + " (ID: " + newProduct.id + ")"
END SEQUENCE
```

### Admin editing offer price of an existing product

```pascal
SEQUENCE
  changes ← getFormData(existingProduct)
  changes.offerPrice ← 199
  -- discountPercent will be recalculated automatically

  updated ← updateProduct(existingProduct.id, changes)
  DISPLAY "Updated discount: " + updated.discountPercent + "%"
END SEQUENCE
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Price Consistency

*For any* product stored in the DataStore, `product.offerPrice` must be less than or equal to `product.originalPrice`, and `product.discountPercent` must equal `Math.round((1 - product.offerPrice / product.originalPrice) * 100)`.

**Validates: Requirements 8.4, 8.5, 13.2, 14.4**

---

### Property 2: Category Integrity

*For any* product stored in the DataStore, `product.category` must be a member of the valid category list for `product.section` (ARTS_CATEGORIES for "arts", GIFTS_CATEGORIES for "gifts").

**Validates: Requirements 8.6, 9.8**

---

### Property 3: Product ID Uniqueness

*For any* sequence of `addProduct` calls, no two products in the resulting stored array share the same `id`, and each `id` is a RFC 4122-compliant UUID v4 string.

**Validates: Requirements 8.1, 8.8**

---

### Property 4: Filter Soundness

*For any* call to `searchProducts(query, filters, products)`, every product in the returned list must satisfy all non-null filter criteria in `filters` AND must contain `query` (case-insensitive) in at least one of: name, description, or category. A whitespace-only or empty query must not exclude any product from the filter step.

**Validates: Requirements 5.1, 5.2, 6.1, 6.2, 6.3, 6.4, 6.5**

---

### Property 5: Filter Monotonicity

*For any* product list and any two FilterOptions sets F1 and F2 where F2 adds at least one additional non-null constraint to F1, the count of products returned under F2 must be less than or equal to the count returned under F1.

**Validates: Requirements 6.6**

---

### Property 6: Sort Correctness

*For any* non-empty product array and any valid SortField, `sortProducts(products, sortBy)` must return a new array containing the same products in the correct order: alphabetical ascending by name for "name", ascending by offerPrice for "price_asc", descending by offerPrice for "price_desc", descending by discountPercent for "discount". The original array must not be mutated.

**Validates: Requirements 6.7**

---

### Property 7: Admin Gate

*For any* call to `addProduct`, `updateProduct`, or `deleteProduct`, the DataStore must verify that a valid, non-expired session exists before executing the operation; calls without a valid session must raise an AuthError without modifying the data store.

**Validates: Requirements 12.1, 12.4**

---

### Property 8: Idempotent Seeding

*For any* product array already present in localStorage, calling `loadProducts` must return the existing data without overwriting it; the localStorage contents after the call must be identical to the contents before the call.

**Validates: Requirements 7.2**

---

### Property 9: Non-destructive Edit

*For any* `updateProduct(productId, changes)` call on an existing product, the resulting stored product must preserve the original `id` and `createdAt` values exactly, and `updatedAt` must be set to the current time (greater than or equal to the original `updatedAt`).

**Validates: Requirements 8.3, 14.3**

---

### Property 10: Deletion Completeness

*For any* successful `deleteProduct(id)` call, no product with that `id` must exist in the DataStore afterwards, and every product with a different `id` must remain present and unchanged.

**Validates: Requirements 15.1, 15.4**

---

### Property 11: Image Validity

*For any* product stored in the DataStore, the `image` field must be a non-empty string that is either a valid base64 data URI (matching `data:image/[type];base64,[data]`) or a non-empty URL string.

**Validates: Requirements 8.7, 10.1**

---

### Property 12: Export/Import Round Trip

*For any* product array stored in the DataStore, calling `exportData()` then `importData(result)` must produce a DataStore state equivalent to the original — i.e., the same products with the same field values.

**Validates: Requirements 7.5, 7.6**

---

### Property 13: Invalid Form Never Persists

*For any* ProductFormData that fails `validateProductForm` (empty name, name > 120 chars, description > 1000 chars, originalPrice ≤ 0, offerPrice ≤ 0, offerPrice > originalPrice, invalid section, or mismatched category), the localStorage contents must be identical before and after the attempted `addProduct` or `updateProduct` call.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.8, 9.10**

---

### Property 14: Unauthenticated Admin Redirect

*For any* `/admin/*` path accessed without a valid, non-expired session, the AuthGuard must redirect to `/admin/login` without rendering any admin UI content.

**Validates: Requirements 1.4, 12.1, 12.2**

---

### Property 15: ProductCard Renders All Required Fields

*For any* valid Product object, the rendered ProductCard HTML must contain the product's name, offer price, and availability status. When `offerPrice < originalPrice`, it must also contain a strikethrough original price and a discount percentage badge.

**Validates: Requirements 3.1, 3.2, 3.3**

---

### Property 16: ProductDetailView Contains All Fields

*For any* valid Product object, the rendered ProductDetailView must contain the product's name, full description, image source, original price, offer price, discount percentage, availability status, and a contact call-to-action link.

**Validates: Requirements 4.1, 4.2**

---

### Property 17: Whitespace Name Validation

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), submitting it as the product name must cause `validateProductForm` to return a non-empty errors array containing "Product name is required".

**Validates: Requirements 9.1**

---

### Property 18: Incorrect Credentials Never Create Session

*For any* (username, password) pair that does not match the stored credential hash, calling `login(username, password)` must return a Failure result and must not create or modify any session record in localStorage.

**Validates: Requirements 11.2**

---

## Error Handling

### Scenario 1: localStorage Unavailable

**Condition**: Browser has localStorage disabled or quota exceeded.
**Response**: Display a banner: "Your browser doesn't support local storage. Some features may not work."
**Recovery**: App falls back to in-memory state for the session; changes are not persisted.

---

### Scenario 2: Invalid Admin Credentials

**Condition**: Login form submitted with wrong username/password.
**Response**: Display inline error "Invalid username or password." Do not reveal which field is wrong.
**Recovery**: Admin may retry; no lockout on the first version (lockout is a future enhancement).

---

### Scenario 3: Expired Admin Session

**Condition**: Admin accesses `/admin/*` route after session expiry.
**Response**: Redirect to `/admin/login` with message "Session expired. Please log in again."
**Recovery**: Admin re-authenticates normally.

---

### Scenario 4: Product Form Validation Failure

**Condition**: Admin submits product form with missing or invalid fields.
**Response**: Highlight invalid fields with red borders and display specific error messages below each field.
**Recovery**: Admin corrects the fields and resubmits; no data is persisted until validation passes.

---

### Scenario 5: Image Upload Too Large or Wrong Format

**Condition**: Admin uploads a file exceeding 2 MB or a non-image file type.
**Response**: Display error "Please upload an image file smaller than 2 MB."
**Recovery**: Admin selects a different file; previous image (for edits) is preserved.

---

### Scenario 6: Product Not Found on Delete/Edit

**Condition**: `productId` passed to `updateProduct` or `deleteProduct` does not exist in the store.
**Response**: Display error notification "Product not found. It may have already been deleted."
**Recovery**: Admin panel refreshes the product list to reflect current state.

---

### Scenario 7: No Products Match Search/Filter

**Condition**: Search query and/or filters return an empty result set.
**Response**: Display "No products found. Try adjusting your search or filters." with a clear-filters button.
**Recovery**: Customer clears filters or modifies search term.

---

## Testing Strategy

### Unit Testing Approach

Test each pure function in isolation:
- `validateProductForm` — test all validation rules including boundary values (e.g., price = 0, name = 121 chars)
- `searchProducts` — test empty query, no matches, partial matches, case-insensitive matching
- `matchesFilters` — test each filter dimension independently and in combination
- `sortProducts` — test all four sort modes including ties
- `isValidCategory` — test valid and invalid categories for each section
- `discountPercent` calculation — verify rounding at boundary values

### Property-Based Testing Approach

**Property Test Library**: fast-check (JavaScript)

Key properties to verify with randomly generated inputs:

- **Price consistency**: For any valid `ProductFormData`, `addProduct` always produces a product where `offerPrice <= originalPrice` and `discountPercent` is correctly derived.
- **Search subset**: `searchProducts(q, f, products)` always returns a subset of `products`.
- **Filter monotonicity**: Adding more filter constraints never increases the result count.
- **Idempotent update**: Calling `updateProduct` twice with the same data produces the same result as calling it once.
- **Delete removes exactly one**: `LENGTH(before) - LENGTH(after) = 1` after a successful `deleteProduct`.

### Integration Testing Approach

- Full add → edit → delete lifecycle via the admin UI
- Login → session expiry → redirect flow
- Seed from JSON → modify via admin → verify localStorage reflects changes
- Category tab navigation shows only products from the selected category
- Search input debounce does not produce stale results

---

## Performance Considerations

- Product images are stored as base64 in localStorage. localStorage has a typical limit of 5-10 MB per origin. Admin should be advised to keep images compressed (< 2 MB each). With ~50 products at ~100 KB average, total usage is well within limits.
- Search and filter operate in-memory over the full product array. For the expected dataset size (< 500 products), linear scan is acceptable. No indexing required.
- Product grids should use lazy loading for images (`loading="lazy"`) to avoid blocking initial render.
- Debounce the search input handler (300 ms) to avoid excessive re-renders on every keystroke.
- Category tab switching re-filters the in-memory product array; no re-fetch from localStorage is needed.

---

## Security Considerations

- Admin credentials must NOT be stored in plaintext in source code or localStorage. Credentials should be hashed (e.g., SHA-256) and compared against a stored hash.
- Session tokens must be sufficiently random (use `crypto.getRandomValues`).
- There is no server-side enforcement — this is a client-side-only security model. It is appropriate for a low-risk public catalog admin; production deployments requiring strong security would need a backend.
- All admin routes must check session validity (not just existence) on every render.
- Image uploads: validate MIME type and enforce size limits client-side before encoding to base64.
- Never expose session tokens or credentials in URLs or query parameters.

---

## Dependencies

| Dependency | Purpose | Notes |
|---|---|---|
| Vanilla JS / TypeScript | Application logic | No framework required; or use a lightweight bundler |
| Mermaid (optional) | Diagram rendering if used in-app | Only if architecture diagrams are shown in the UI |
| fast-check | Property-based testing | Dev dependency only |
| A CSS framework (e.g., Tailwind CSS or Bootstrap) | Responsive styling | Choose based on project preference |
| Vite or Parcel | Bundler for static build | Produces deployable static files |
| crypto (Web API) | UUID generation, session token generation | Built into modern browsers |
| localStorage (Web API) | Data persistence | Built into modern browsers |
