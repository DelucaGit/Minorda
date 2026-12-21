import { describe, expect, it } from "vitest";

import { parseStoredHandles, toggleFavorite } from "@/app/lib/favorites/favorite-handles";
import {
  FAVORITES_STORAGE_KEY,
  LEGACY_FAVORITES_STORAGE_KEY,
  createFavoritesStore,
  type FavoritesStorage,
} from "@/app/lib/favorites/favorites-store";

function memoryStorage(initial: Record<string, string> = {}): FavoritesStorage & { items: Map<string, string> } {
  const items = new Map(Object.entries(initial));
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

describe("favorite handles", () => {
  it("togglingAnUnsavedHandleAddsIt", () => {
    expect(toggleFavorite(["a"], "b")).toEqual(["a", "b"]);
  });

  it("togglingASavedHandleRemovesIt", () => {
    expect(toggleFavorite(["a", "b"], "a")).toEqual(["b"]);
  });

  it("parsingKeepsUniqueNonEmptyStrings", () => {
    expect(parseStoredHandles(["a", "", 3, null, "a", "b"])).toEqual(["a", "b"]);
  });

  it("parsingAnythingButAnArrayGivesNoFavorites", () => {
    expect(parseStoredHandles("a")).toEqual([]);
  });
});

describe("favorites store", () => {
  it("toggleSavesAndTheSnapshotFollows", () => {
    const storage = memoryStorage();
    const store = createFavoritesStore(() => storage);
    store.toggle("apex-pro-performance-tee");
    expect(store.getSnapshot()).toEqual(["apex-pro-performance-tee"]);
    expect(JSON.parse(storage.items.get(FAVORITES_STORAGE_KEY)!)).toEqual(["apex-pro-performance-tee"]);
  });

  it("snapshotIsTheSameArrayUntilStorageChanges", () => {
    const store = createFavoritesStore(() => memoryStorage({ [FAVORITES_STORAGE_KEY]: '["a"]' }));
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("oldPreviewFavoritesMoveToTheNewKey", () => {
    const storage = memoryStorage({ [LEGACY_FAVORITES_STORAGE_KEY]: '["a","b"]' });
    const store = createFavoritesStore(() => storage);
    store.migrateLegacyFavorites();
    expect(store.getSnapshot()).toEqual(["a", "b"]);
    expect(storage.items.has(LEGACY_FAVORITES_STORAGE_KEY)).toBe(false);
  });

  it("migrationNeverOverwritesNewerFavorites", () => {
    const storage = memoryStorage({
      [FAVORITES_STORAGE_KEY]: '["c"]',
      [LEGACY_FAVORITES_STORAGE_KEY]: '["a"]',
    });
    const store = createFavoritesStore(() => storage);
    store.migrateLegacyFavorites();
    expect(store.getSnapshot()).toEqual(["c"]);
  });
});

function blockedStorage(): FavoritesStorage {
  const block = () => {
    throw new DOMException("The operation is insecure.", "SecurityError");
  };
  return { getItem: block, setItem: block, removeItem: block };
}

function fullStorage(initial: Record<string, string> = {}): FavoritesStorage & { items: Map<string, string> } {
  const storage = memoryStorage(initial);
  return {
    ...storage,
    setItem: () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    },
  };
}

describe("favorites store with unavailable storage", () => {
  it("aStorageGetterThatThrowsGivesNoFavorites", () => {
    const store = createFavoritesStore(() => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    });
    expect(store.getSnapshot()).toEqual([]);
  });

  it("blockedStorageGivesNoFavorites", () => {
    const store = createFavoritesStore(blockedStorage);
    expect(store.getSnapshot()).toEqual([]);
  });

  it("togglingWithBlockedStorageFailsQuietly", () => {
    const store = createFavoritesStore(blockedStorage);
    expect(() => store.toggle("a")).not.toThrow();
    expect(store.getSnapshot()).toEqual([]);
  });

  it("migratingWithBlockedStorageFailsQuietly", () => {
    const store = createFavoritesStore(blockedStorage);
    expect(() => store.migrateLegacyFavorites()).not.toThrow();
  });

  it("aFullStorageKeepsTheSavedFavorites", () => {
    const storage = fullStorage({ [FAVORITES_STORAGE_KEY]: '["a"]' });
    const store = createFavoritesStore(() => storage);
    expect(() => store.toggle("b")).not.toThrow();
    expect(store.getSnapshot()).toEqual(["a"]);
  });

  it("aFailedMigrationKeepsTheOldFavorites", () => {
    const storage = fullStorage({ [LEGACY_FAVORITES_STORAGE_KEY]: '["a"]' });
    const store = createFavoritesStore(() => storage);
    store.migrateLegacyFavorites();
    expect(storage.items.has(LEGACY_FAVORITES_STORAGE_KEY)).toBe(true);
  });
});
