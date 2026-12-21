export type StoreSource = "preview" | "shopify";

function isStoreSource(value: string | undefined): value is StoreSource {
  return value === "preview" || value === "shopify";
}

export function storeSource(): StoreSource {
  const configured = process.env.STORE_SOURCE;
  if (isStoreSource(configured)) return configured;
  return process.env.NODE_ENV === "production" ? "shopify" : "preview";
}
