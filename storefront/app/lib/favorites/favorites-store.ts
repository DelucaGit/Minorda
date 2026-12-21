import { parseStoredHandles, toggleFavorite } from "@/app/lib/favorites/favorite-handles";

export const FAVORITES_STORAGE_KEY = "minorda-favorites-v1";
export const LEGACY_FAVORITES_STORAGE_KEY = "minorda-preview-favorites";

export type FavoritesStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const NO_FAVORITES: readonly string[] = Object.freeze([]);

function parseRaw(raw: string | null): readonly string[] {
  if (raw === null) return NO_FAVORITES;
  try {
    return parseStoredHandles(JSON.parse(raw));
  } catch {
    return NO_FAVORITES;
  }
}

function readItem(getStorage: () => FavoritesStorage, key: string): string | null {
  try {
    return getStorage().getItem(key);
  } catch {
    return null;
  }
}

function writeItem(getStorage: () => FavoritesStorage, key: string, value: string): boolean {
  try {
    getStorage().setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function removeItem(getStorage: () => FavoritesStorage, key: string): boolean {
  try {
    getStorage().removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function createFavoritesStore(getStorage: () => FavoritesStorage) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedHandles: readonly string[] = NO_FAVORITES;

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function getSnapshot(): readonly string[] {
    const raw = readItem(getStorage, FAVORITES_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedHandles = parseRaw(raw);
    }
    return cachedHandles;
  }

  function migrateLegacyFavorites() {
    const legacyRaw = readItem(getStorage, LEGACY_FAVORITES_STORAGE_KEY);
    if (legacyRaw === null) return;
    const hasNewerFavorites = readItem(getStorage, FAVORITES_STORAGE_KEY) !== null;
    if (!hasNewerFavorites) {
      const migrated = writeItem(getStorage, FAVORITES_STORAGE_KEY, JSON.stringify(parseRaw(legacyRaw)));
      if (!migrated) return;
    }
    removeItem(getStorage, LEGACY_FAVORITES_STORAGE_KEY);
  }

  function toggle(handle: string) {
    const current = getSnapshot();
    const next = toggleFavorite(current, handle);
    if (next.length === current.length) return;
    if (!writeItem(getStorage, FAVORITES_STORAGE_KEY, JSON.stringify(next))) return;
    notify();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    migrateLegacyFavorites();
    const onStorage = (event: StorageEvent) => {
      if (event.key === FAVORITES_STORAGE_KEY || event.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    subscribe,
    getSnapshot,
    getServerSnapshot: () => NO_FAVORITES,
    migrateLegacyFavorites,
    toggle,
  };
}
