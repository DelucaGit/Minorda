export function toggleFavorite(handles: readonly string[], handle: string): string[] {
  return handles.includes(handle)
    ? handles.filter((item) => item !== handle)
    : [...handles, handle];
}

export function parseStoredHandles(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const handles = value.filter(
    (item): item is string => typeof item === "string" && item.length > 0,
  );
  return [...new Set(handles)];
}
