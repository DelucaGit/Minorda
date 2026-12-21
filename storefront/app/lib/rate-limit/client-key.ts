export const UNKNOWN_CLIENT_KEY = "unknown";

type HeaderReader = {
  get(name: string): string | null;
};

function firstForwardedAddress(forwardedFor: string | null): string | null {
  const first = forwardedFor?.split(",")[0]?.trim();
  return first ? first : null;
}

function trimmedOrNull(value: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function clientKeyFromHeaders(headers: HeaderReader): string {
  return (
    firstForwardedAddress(headers.get("x-forwarded-for")) ??
    trimmedOrNull(headers.get("x-real-ip")) ??
    UNKNOWN_CLIENT_KEY
  );
}
