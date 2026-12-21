export type CatalogLoad<T> = { ok: true; value: T } | { ok: false };

export async function loadFromCatalog<T>(
  context: string,
  request: () => Promise<T>,
): Promise<CatalogLoad<T>> {
  try {
    return { ok: true, value: await request() };
  } catch (error) {
    console.error(`[catalog] ${context} failed`, error);
    return { ok: false };
  }
}
