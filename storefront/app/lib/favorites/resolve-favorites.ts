"use server";

import { catalog, type Product } from "@/app/lib/catalog";
import { MAX_FAVORITES, parseStoredHandles } from "@/app/lib/favorites/favorite-handles";
import { enforceActionRateLimit } from "@/app/lib/rate-limit/action-rate-limit";

export async function resolveFavorites(handles: unknown): Promise<Product[]> {
  await enforceActionRateLimit("resolveFavorites");
  const validHandles = parseStoredHandles(handles).slice(0, MAX_FAVORITES);
  if (validHandles.length === 0) return [];
  return catalog().productsByHandles(validHandles);
}
