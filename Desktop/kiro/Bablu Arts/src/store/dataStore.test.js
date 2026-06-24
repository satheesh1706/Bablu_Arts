/**
 * @file dataStore.test.js
 * @description Unit tests for DataStore read, seed, and persistence.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  loadAllProducts,
  persistProducts,
  getProduct,
  _resetCache,
  _getCache,
  STORAGE_KEY,
} from "./dataStore.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a minimal Product-like object for testing. */
function makeProduct(id, name = "Test Product") {
  return {
    id,
    section: "arts",
    category: "Stickering",
    name,
    description: "A test product",
    image: "data:image/png;base64,abc",
    originalPrice: 100,
    offerPrice: 80,
    discountPercent: 20,
    isAvailable: true,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
  };
}

// ---------------------------------------------------------------------------
// Mock localStorage
// ---------------------------------------------------------------------------

function createLocalStorageMock() {
  let store = {};
  return {
    getItem: vi.fn((key) => (key in store ? store[key] : null)),
    setItem: vi.fn((key, value) => {
      store[key] = String(value);
    }),
    removeItem: vi.fn((key) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get _store() {
      return store;
    },
  };
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

let localStorageMock;

beforeEach(() => {
  // Reset module-level in-memory cache before each test.
  _resetCache();

  // Create a fresh localStorage mock.
  localStorageMock = createLocalStorageMock();
  Object.defineProperty(globalThis, "localStorage", {
    value: localStorageMock,
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// loadAllProducts — seeding on first load (Requirement 7.1)
// ---------------------------------------------------------------------------

describe("loadAllProducts — first load (seed)", () => {
  it("fetches /data/products.json when localStorage is empty", async () => {
    const seedProducts = [makeProduct("seed-1"), makeProduct("seed-2")];

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => seedProducts,
    });

    const result = await loadAllProducts();

    expect(fetch).toHaveBeenCalledWith("/data/products.json");
    expect(result).toEqual(seedProducts);
  });

  it("persists seed data to localStorage on first load", async () => {
    const seedProducts = [makeProduct("seed-1")];

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => seedProducts,
    });

    await loadAllProducts();

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(seedProducts)
    );
  });

  it("returns empty array if seed fetch fails", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("Network error"));

    const result = await loadAllProducts();

    expect(result).toEqual([]);
  });

  it("returns empty array if seed endpoint returns non-OK status", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => [],
    });

    const result = await loadAllProducts();

    expect(result).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// loadAllProducts — existing data (Requirement 7.2)
// ---------------------------------------------------------------------------

describe("loadAllProducts — existing data (no re-seed)", () => {
  it("reads existing products from localStorage without fetching", async () => {
    const existing = [makeProduct("existing-1"), makeProduct("existing-2")];
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify(existing));

    globalThis.fetch = vi.fn();

    const result = await loadAllProducts();

    expect(fetch).not.toHaveBeenCalled();
    expect(result).toEqual(existing);
  });

  it("does not overwrite localStorage when data already exists", async () => {
    const existing = [makeProduct("existing-1")];
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify(existing));

    globalThis.fetch = vi.fn();

    // Clear call history accumulated during the seed setup above, so we
    // can assert that loadAllProducts does not call setItem with the key.
    localStorageMock.setItem.mockClear();

    await loadAllProducts();

    // setItem should NOT have been called to overwrite existing data
    expect(localStorageMock.setItem).not.toHaveBeenCalledWith(
      STORAGE_KEY,
      expect.anything()
    );
  });
});

// ---------------------------------------------------------------------------
// loadAllProducts — in-memory caching
// ---------------------------------------------------------------------------

describe("loadAllProducts — in-memory cache", () => {
  it("returns cached data on subsequent calls without re-reading localStorage", async () => {
    const products = [makeProduct("cache-1")];
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify(products));

    globalThis.fetch = vi.fn();

    const first = await loadAllProducts();
    // Reset the mock call counts after first load to detect further calls
    localStorageMock.getItem.mockClear();

    const second = await loadAllProducts();

    expect(localStorageMock.getItem).not.toHaveBeenCalled();
    expect(second).toBe(first); // exact same reference
  });
});

// ---------------------------------------------------------------------------
// loadAllProducts — localStorage unavailable (Requirement 7.4)
// ---------------------------------------------------------------------------

describe("loadAllProducts — localStorage unavailable", () => {
  it("emits storage-unavailable event and falls back to in-memory", async () => {
    // Make localStorage throw on every access
    Object.defineProperty(globalThis, "localStorage", {
      get() {
        throw new DOMException("Storage disabled", "SecurityError");
      },
      configurable: true,
    });

    const seedProducts = [makeProduct("seed-1")];
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => seedProducts,
    });

    const events = [];
    globalThis.window = globalThis;
    const originalDispatch = globalThis.dispatchEvent?.bind(globalThis);
    globalThis.dispatchEvent = (evt) => {
      events.push(evt);
      return true;
    };

    const result = await loadAllProducts();

    expect(result).toEqual(seedProducts);

    const storageEvent = events.find((e) => e.type === "storage-unavailable");
    expect(storageEvent).toBeDefined();

    // Restore
    if (originalDispatch) globalThis.dispatchEvent = originalDispatch;
  });
});

// ---------------------------------------------------------------------------
// persistProducts (Requirement 7.3)
// ---------------------------------------------------------------------------

describe("persistProducts", () => {
  it("serialises products and writes to localStorage", () => {
    const products = [makeProduct("p-1"), makeProduct("p-2")];

    persistProducts(products);

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(products)
    );
  });

  it("updates in-memory cache to match the supplied array", () => {
    const products = [makeProduct("p-1")];

    persistProducts(products);

    expect(_getCache()).toEqual(products);
  });

  it("keeps cache reference identical to the supplied array", () => {
    const products = [makeProduct("p-1")];

    persistProducts(products);

    expect(_getCache()).toBe(products);
  });

  it("emits storage-unavailable when localStorage write throws (quota)", () => {
    localStorageMock.setItem.mockImplementation(() => {
      throw new DOMException("QuotaExceededError");
    });

    const events = [];
    const savedDispatch = globalThis.dispatchEvent;
    globalThis.dispatchEvent = (evt) => {
      events.push(evt);
      return true;
    };

    persistProducts([makeProduct("p-1")]);

    const evt = events.find((e) => e.type === "storage-unavailable");
    expect(evt).toBeDefined();

    globalThis.dispatchEvent = savedDispatch;
  });
});

// ---------------------------------------------------------------------------
// getProduct
// ---------------------------------------------------------------------------

describe("getProduct", () => {
  it("returns the matching product from in-memory cache", () => {
    const p1 = makeProduct("get-1", "First");
    const p2 = makeProduct("get-2", "Second");
    persistProducts([p1, p2]);

    expect(getProduct("get-1")).toEqual(p1);
    expect(getProduct("get-2")).toEqual(p2);
  });

  it("returns null when id is not found in cache", () => {
    persistProducts([makeProduct("get-1")]);

    expect(getProduct("nonexistent")).toBeNull();
  });

  it("falls back to localStorage when cache is empty", () => {
    // Don't call loadAllProducts — cache remains null
    const p = makeProduct("ls-1", "From localStorage");
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify([p]));

    // _products is null at this point (resetCache ran in beforeEach)
    expect(_getCache()).toBeNull();

    const result = getProduct("ls-1");
    expect(result).toEqual(p);
  });

  it("returns null when cache is empty and localStorage has no matching product", () => {
    const p = makeProduct("ls-1");
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify([p]));

    expect(getProduct("no-match")).toBeNull();
  });

  it("returns null when cache is empty and localStorage is also empty", () => {
    expect(getProduct("any-id")).toBeNull();
  });
});
