import { beforeEach, describe, expect, it, vi } from "vitest";

const productsByHandles = vi.fn(async (handles: string[]) => handles.map((handle) => ({ handle })));

vi.mock("@/app/lib/catalog", () => ({
  catalog: () => ({ productsByHandles }),
}));

const { resolveFavorites } = await import("@/app/lib/favorites/resolve-favorites");

const RESOLVED_FAVORITES_CAP = 50;

beforeEach(() => {
  productsByHandles.mockClear();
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
    expect(await resolveFavorites(["Hoodie", 3, null])).toEqual([]);
    expect(productsByHandles).not.toHaveBeenCalled();
  });
});
