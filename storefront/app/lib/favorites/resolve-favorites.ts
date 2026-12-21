"use server";

import { catalog, type Product } from "@/app/lib/catalog";
import { parseStoredHandles } from "@/app/lib/favorites/favorite-handles";
import { enforceActionRateLimit } from "@/app/lib/rate-limit/action-rate-limit";

const MAX_RESOLVED_FAVORITES = 50;

export async function resolveFavorites(handles: unknown): Promise<Product[]> {
  await enforceActionRateLimit("resolveFavorites");
  const validHandles = parseStoredHandles(handles).slice(0, MAX_RESOLVED_FAVORITES);
  if (validHandles.length === 0) return [];
  return catalog().productsByHandles(validHandles);
}
