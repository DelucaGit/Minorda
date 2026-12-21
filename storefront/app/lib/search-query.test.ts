import { describe, expect, it } from "vitest";

import { MAX_SEARCH_QUERY_LENGTH, normalizeSearchQuery } from "@/app/lib/search-query";

describe("normalizeSearchQuery", () => {
  it("aMissingQueryIsEmpty", () => {
    expect(normalizeSearchQuery(undefined)).toBe("");
  });

  it("aQueryIsTrimmed", () => {
    expect(normalizeSearchQuery("  tee  ")).toBe("tee");
  });

  it("aRepeatedQueryUsesTheFirstValue", () => {
    expect(normalizeSearchQuery(["a", "b"])).toBe("a");
  });

  it("anEmptyListIsEmpty", () => {
    expect(normalizeSearchQuery([])).toBe("");
  });

  it("aLongQueryIsCappedAtTheMaximumLength", () => {
    expect(normalizeSearchQuery("x".repeat(500))).toHaveLength(MAX_SEARCH_QUERY_LENGTH);
  });
});
