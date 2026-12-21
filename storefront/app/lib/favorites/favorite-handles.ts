export const MAX_HANDLE_LENGTH = 255;
export const MAX_FAVORITES = 50;
const PRODUCT_HANDLE_PATTERN = /^[\p{L}\p{M}\p{N}_-]+$/u;

export function canAddFavorite(handles: readonly string[]): boolean {
  return handles.length < MAX_FAVORITES;
}

export function toggleFavorite(handles: readonly string[], handle: string): string[] {
  if (handles.includes(handle)) return handles.filter((item) => item !== handle);
  if (!canAddFavorite(handles)) return [...handles];
  return [...handles, handle];
}

export function isValidProductHandle(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_HANDLE_LENGTH &&
    PRODUCT_HANDLE_PATTERN.test(value)
  );
}

export function parseStoredHandles(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isValidProductHandle))];
}
