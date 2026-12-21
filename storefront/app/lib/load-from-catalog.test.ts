import { afterEach, describe, expect, it, vi } from "vitest";

import { loadFromCatalog } from "@/app/lib/load-from-catalog";

describe("loadFromCatalog", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("aSuccessfulRequestGivesItsValue", async () => {
    expect(await loadFromCatalog("test", async () => 42)).toEqual({ ok: true, value: 42 });
  });

  it("aFailedRequestIsLoggedAndCarriesNoErrorDetails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const secret = new Error("Shopify 401: bad token abc123");
    const result = await loadFromCatalog("featured products", async () => {
      throw secret;
    });
    expect(result).toEqual({ ok: false });
    expect(log).toHaveBeenCalledWith("[catalog] featured products failed", secret);
  });

  it("aRequestThatThrowsBeforeReturningAPromiseIsCaught", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await loadFromCatalog("broken setup", () => {
      throw new Error("missing config");
    });
    expect(result).toEqual({ ok: false });
  });
});
