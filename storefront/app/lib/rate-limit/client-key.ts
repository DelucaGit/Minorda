import type { StoreEnvironment } from "@/app/lib/store-source";

export const TRUSTED_CLIENT_IP_HEADER_VARIABLE = "TRUSTED_CLIENT_IP_HEADER";
export const TRUSTED_PROXY_COUNT_VARIABLE = "TRUSTED_PROXY_COUNT";
export const FORWARDED_FOR_HEADER = "x-forwarded-for";
export const UNKNOWN_CLIENT_KEY = "unknown";
export const SHARED_CLIENT_KEY = "everyone";

const POSITIVE_INTEGER_PATTERN = /^[1-9][0-9]*$/;
const HEADER_NAME_PATTERN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;

export type ClientAddressPolicy =
  | { kind: "trustedHeader"; headerName: string }
  | { kind: "trustedProxyCount"; proxyCount: number }
  | { kind: "unconfigured" };

type HeaderReader = {
  get(name: string): string | null;
};

function configuredHeaderName(environment: StoreEnvironment): string | null {
  const name = environment[TRUSTED_CLIENT_IP_HEADER_VARIABLE]?.trim().toLowerCase();
  if (!name || !HEADER_NAME_PATTERN.test(name)) return null;
  return name;
}

function configuredProxyCount(environment: StoreEnvironment): number | null {
  const count = environment[TRUSTED_PROXY_COUNT_VARIABLE]?.trim();
  if (!count || !POSITIVE_INTEGER_PATTERN.test(count)) return null;
  const parsed = Number(count);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function clientAddressPolicy(environment: StoreEnvironment = process.env): ClientAddressPolicy {
  const headerName = configuredHeaderName(environment);
  if (headerName) return { kind: "trustedHeader", headerName };
  const proxyCount = configuredProxyCount(environment);
  if (proxyCount) return { kind: "trustedProxyCount", proxyCount };
  return { kind: "unconfigured" };
}

function addressList(value: string | null): string[] {
  if (!value) return [];
  return value.split(",").map((entry) => entry.trim());
}

function nonEmptyOrUnknown(address: string | undefined): string {
  return address ? address : UNKNOWN_CLIENT_KEY;
}

function addressSeenByOutermostTrustedProxy(headers: HeaderReader, proxyCount: number): string {
  const addresses = addressList(headers.get(FORWARDED_FOR_HEADER));
  if (addresses.length < proxyCount) return UNKNOWN_CLIENT_KEY;
  return nonEmptyOrUnknown(addresses[addresses.length - proxyCount]);
}

function addressFromTrustedHeader(headers: HeaderReader, headerName: string): string {
  return nonEmptyOrUnknown(addressList(headers.get(headerName))[0]);
}

export function clientKeyFromHeaders(headers: HeaderReader, policy: ClientAddressPolicy): string {
  switch (policy.kind) {
    case "trustedHeader":
      return addressFromTrustedHeader(headers, policy.headerName);
    case "trustedProxyCount":
      return addressSeenByOutermostTrustedProxy(headers, policy.proxyCount);
    case "unconfigured":
      return SHARED_CLIENT_KEY;
  }
}
