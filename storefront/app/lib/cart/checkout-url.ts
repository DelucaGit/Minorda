const REQUIRED_PROTOCOL = "https:";
const SHOPIFY_CHECKOUT_HOST_SUFFIX = ".myshopify.com";

function parsedUrl(value: string | null | undefined): URL | null {
  if (!value || !URL.canParse(value)) return null;
  return new URL(value);
}

function isShopifyCheckoutHost(hostname: string): boolean {
  return hostname.endsWith(SHOPIFY_CHECKOUT_HOST_SUFFIX);
}

function isStorefrontHost(hostname: string, storefrontEndpoint: string | null): boolean {
  const endpoint = parsedUrl(storefrontEndpoint);
  return endpoint !== null && endpoint.hostname === hostname;
}

export function safeCheckoutUrl(
  candidate: string | null | undefined,
  storefrontEndpoint: string | null,
): string | null {
  const url = parsedUrl(candidate);
  if (!url || url.protocol !== REQUIRED_PROTOCOL) return null;
  if (url.username || url.password) return null;
  const trusted =
    isShopifyCheckoutHost(url.hostname) || isStorefrontHost(url.hostname, storefrontEndpoint);
  return trusted ? url.href : null;
}
