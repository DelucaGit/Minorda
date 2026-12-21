import { describe, expect, it } from "vitest";

import { handleFromRouteParam, productPath } from "@/app/lib/product-path";
import { mockWrestlingProducts } from "@/app/lib/mock-products";

describe("productPath", () => {
  it("keepsAsciiHandlesUnchanged", () => {
    expect(productPath("apex-pro_tee-44")).toBe("/products/apex-pro_tee-44");
  });

  it("keepsEveryMockProductLinkAsBefore", () => {
    for (const { handle } of mockWrestlingProducts) expect(productPath(handle)).toBe(`/products/${handle}`);
  });

  it("percentEncodesNonAsciiHandles", () => {
    expect(productPath("tröja")).toBe("/products/tr%C3%B6ja");
  });
});

describe("handleFromRouteParam", () => {
  it("decodesAnEncodedParam", () => {
    expect(handleFromRouteParam("tr%C3%B6ja")).toBe("tröja");
  });

  it("leavesAnAlreadyDecodedParamAlone", () => {
    expect(handleFromRouteParam("tröja")).toBe("tröja");
    expect(handleFromRouteParam("apex-pro-tee")).toBe("apex-pro-tee");
  });

  it("returnsAMalformedParamAsItIs", () => {
    expect(handleFromRouteParam("%E0%A4%A")).toBe("%E0%A4%A");
  });

  it("roundTripsThroughProductPath", () => {
    const handle = "strandkläder_ß-2";
    const param = productPath(handle).slice("/products/".length);
    expect(handleFromRouteParam(param)).toBe(handle);
  });
});
