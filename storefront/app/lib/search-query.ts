export const MAX_SEARCH_QUERY_LENGTH = 100;

export type SearchParamValue = string | string[] | undefined;

export function normalizeSearchQuery(value: SearchParamValue): string {
  const first = Array.isArray(value) ? value[0] : value;
  if (typeof first !== "string") return "";
  return first.trim().slice(0, MAX_SEARCH_QUERY_LENGTH).trim();
}
