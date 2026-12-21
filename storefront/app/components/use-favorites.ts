"use client";

import { useSyncExternalStore } from "react";

import { canAddFavorite } from "@/app/lib/favorites/favorite-handles";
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
    isFull: !canAddFavorite(handles),
    isFavorite: (handle: string) => handles.includes(handle),
    toggle: browserFavorites.toggle,
  };
}
