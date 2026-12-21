import type { StoreEnvironment } from "@/app/lib/store-source";

export const CHECKOUT_HOSTS_VARIABLE = "SHOPIFY_CHECKOUT_HOSTS";

const REQUIRED_PROTOCOL = "https:";
const HOST_LIST_SEPARATOR = ",";

function parsedUrl(value: string | null | undefined): URL | null {
  if (!value || !URL.canParse(value)) return null;
  return new URL(value);
}

export function configuredCheckoutHosts(environment: StoreEnvironment = process.env): string[] {
  const configured = environment[CHECKOUT_HOSTS_VARIABLE] ?? "";
  return configured
    .split(HOST_LIST_SEPARATOR)
    .map((host) => host.trim().toLowerCase())
    .filter((host) => host.length > 0);
}

export function trustedCheckoutHosts(
  storefrontEndpoint: string | null,
  extraHosts: readonly string[],
): Set<string> {
  const endpointHost = parsedUrl(storefrontEndpoint)?.hostname;
  return new Set(endpointHost ? [endpointHost, ...extraHosts] : extraHosts);
}

export function safeCheckoutUrl(
  candidate: string | null | undefined,
  trustedHosts: ReadonlySet<string>,
): string | null {
  const url = parsedUrl(candidate);
  if (!url || url.protocol !== REQUIRED_PROTOCOL) return null;
  if (url.username || url.password) return null;
  return trustedHosts.has(url.hostname) ? url.href : null;
}
