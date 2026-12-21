import { beforeEach, describe, expect, it, vi } from "vitest";

const productsByHandles = vi.fn(async (handles: string[]) => handles.map((handle) => ({ handle })));
const requestHeaders = vi.hoisted(() => ({ clientAddress: "203.0.113.1" }));

vi.mock("@/app/lib/catalog", () => ({
  catalog: () => ({ productsByHandles }),
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": requestHeaders.clientAddress }),
}));

vi.stubEnv("TRUSTED_PROXY_COUNT", "1");

const { resolveFavorites } = await import("@/app/lib/favorites/resolve-favorites");
const { ACTION_CALLS_PER_WINDOW, RateLimitedError } = await import("@/app/lib/rate-limit/action-rate-limit");

const RESOLVED_FAVORITES_CAP = 50;

beforeEach(() => {
  productsByHandles.mockClear();
  requestHeaders.clientAddress = "203.0.113.1";
});

describe("resolveFavorites", () => {
  it("asksTheCatalogForAtMostFiftyHandles", async () => {
    const handles = Array.from({ length: 200 }, (_, index) => `product-${index}`);

    await resolveFavorites(handles);
    expect(productsByHandles).toHaveBeenCalledTimes(1);
    expect(productsByHandles.mock.calls[0][0]).toEqual(handles.slice(0, RESOLVED_FAVORITES_CAP));
  });

  it("dropsInvalidHandlesBeforeCountingTowardsTheCap", async () => {
    const invalid = Array.from({ length: 60 }, (_, index) => `Invalid ${index}`);

    await resolveFavorites([...invalid, "hoodie"]);
    expect(productsByHandles.mock.calls[0][0]).toEqual(["hoodie"]);
  });

  it("neverCallsTheCatalogWhenNoHandleIsValid", async () => {
    expect(await resolveFavorites(["hoodie tee", "", 3, null])).toEqual([]);
    expect(productsByHandles).not.toHaveBeenCalled();
  });

  it("rejectsWithoutCallingTheCatalogOnceAClientIsOverTheLimit", async () => {
    requestHeaders.clientAddress = "198.51.100.20";
    for (let call = 0; call < ACTION_CALLS_PER_WINDOW; call += 1) await resolveFavorites(["hoodie"]);
    productsByHandles.mockClear();

    await expect(resolveFavorites(["hoodie"])).rejects.toBeInstanceOf(RateLimitedError);
    expect(productsByHandles).not.toHaveBeenCalled();
  });

  it("keepsServingOtherClientsWhileOneIsLimited", async () => {
    requestHeaders.clientAddress = "198.51.100.21";
    for (let call = 0; call < ACTION_CALLS_PER_WINDOW; call += 1) await resolveFavorites(["hoodie"]);
    requestHeaders.clientAddress = "198.51.100.22";

    await expect(resolveFavorites(["hoodie"])).resolves.toEqual([{ handle: "hoodie" }]);
  });
});
