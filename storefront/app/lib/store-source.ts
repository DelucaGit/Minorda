export type StoreSource = "preview" | "shopify";

export type StoreEnvironment = Readonly<Record<string, string | undefined>>;

export const STORE_SOURCE_VARIABLE = "STORE_SOURCE";
export const STOREFRONT_ENDPOINT_VARIABLE = "SHOPIFY_STOREFRONT_ENDPOINT";
export const STOREFRONT_PRIVATE_TOKEN_VARIABLE = "SHOPIFY_STOREFRONT_PRIVATE_TOKEN";

export class StorefrontEndpointError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorefrontEndpointError";
  }
}

function isStoreSource(value: string | undefined): value is StoreSource {
  return value === "preview" || value === "shopify";
}

export function storeSource(
  environment: StoreEnvironment = process.env,
): StoreSource {
  const configured = environment[STORE_SOURCE_VARIABLE];
  if (isStoreSource(configured)) return configured;
  return environment.NODE_ENV === "production" ? "shopify" : "preview";
}

function isHttpsUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  return new URL(value).protocol === "https:";
}

export function storefrontEndpoint(
  environment: StoreEnvironment = process.env,
): string {
  const configured = environment[STOREFRONT_ENDPOINT_VARIABLE]?.trim();
  if (!configured) {
    throw new StorefrontEndpointError(
      `${STOREFRONT_ENDPOINT_VARIABLE} is not set. The store is in Shopify mode, so it needs the Storefront API GraphQL URL of the shop it should sell from. Set ${STOREFRONT_ENDPOINT_VARIABLE}, or set ${STORE_SOURCE_VARIABLE}=preview to use the built-in preview catalog. See storefront/.env.example.`,
    );
  }
  if (!isHttpsUrl(configured)) {
    throw new StorefrontEndpointError(
      `${STOREFRONT_ENDPOINT_VARIABLE} must be an https URL, got "${configured}".`,
    );
  }
  return configured;
}

export function storefrontPrivateToken(
  environment: StoreEnvironment = process.env,
): string | null {
  return environment[STOREFRONT_PRIVATE_TOKEN_VARIABLE]?.trim() || null;
}
