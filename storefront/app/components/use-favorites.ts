"use client";

import { useSyncExternalStore } from "react";

import { createFavoritesStore } from "@/app/lib/favorites/favorites-store";

const browserFavorites = createFavoritesStore(() => window.localStorage);

export function useFavorites() {
  const handles = useSyncExternalStore(
    browserFavorites.subscribe,
    browserFavorites.getSnapshot,
    browserFavorites.getServerSnapshot,
  );

  return {
    handles,
    count: handles.length,
    isFavorite: (handle: string) => handles.includes(handle),
    toggle: browserFavorites.toggle,
  };
}
