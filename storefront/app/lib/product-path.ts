const PRODUCTS_PATH_PREFIX = "/products/";

export function productPath(handle: string): string {
  return `${PRODUCTS_PATH_PREFIX}${encodeURIComponent(handle)}`;
}

export function handleFromRouteParam(param: string): string {
  try {
    return decodeURIComponent(param);
  } catch {
    return param;
  }
}
