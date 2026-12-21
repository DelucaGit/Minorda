export const MAX_HANDLE_LENGTH = 100;
const PRODUCT_HANDLE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function toggleFavorite(handles: readonly string[], handle: string): string[] {
  return handles.includes(handle)
    ? handles.filter((item) => item !== handle)
    : [...handles, handle];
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
