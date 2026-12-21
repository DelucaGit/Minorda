"use server";

import { catalog, type Product } from "@/app/lib/catalog";
import { parseStoredHandles } from "@/app/lib/favorites/favorite-handles";

const MAX_RESOLVED_FAVORITES = 200;

export async function resolveFavorites(handles: unknown): Promise<Product[]> {
  const validHandles = parseStoredHandles(handles).slice(0, MAX_RESOLVED_FAVORITES);
  if (validHandles.length === 0) return [];
  return catalog().productsByHandles(validHandles);
}
