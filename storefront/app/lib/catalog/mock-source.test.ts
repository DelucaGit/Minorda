import { describe, expect, it } from "vitest";

import { formatMoney } from "@/app/lib/catalog/money";
import { createMockSource } from "@/app/lib/catalog/mock-source";

const source = createMockSource();

function categoryOf(title: string): string {
  if (title.includes("Träningströja") || title.includes("Tee")) return "tee";
  if (title.includes("Fightshorts")) return "shorts";
  if (title.includes("Brottarsko")) return "shoe";
  return "other";
}

describe("mock catalog source", () => {
  it("featuredProductsAlternateTeeShortsAndShoe", async () => {
    const featured = await source.featuredProducts();
    expect(featured).toHaveLength(10);
    expect(featured.map((product) => categoryOf(product.title))).toEqual([
      "tee", "shorts", "shoe", "tee", "shorts", "shoe", "tee", "shorts", "shoe", "tee",
    ]);
  });

  it("everyProductListsItsCategoryFirstAndItsDropSecond", async () => {
    const product = await source.productByHandle("apex-pro-performance-tee");
    expect(product?.collections.map((collection) => collection.handle)).toEqual([
      "traningstrojor",
      expect.any(String),
    ]);
  });

  it("pricesAreSwedishKronorWithoutDecimals", async () => {
    const product = await source.productByHandle("apex-pro-performance-tee");
    expect(product?.price).toEqual({ amount: 649, currencyCode: "SEK" });
    expect(formatMoney(product!.price).replace(/\s/g, " ")).toBe("649 kr");
  });

  it("collectionProductsFiltersByCategory", async () => {
    const products = await source.collectionProducts("brottarskor");
    expect(products).toHaveLength(8);
    expect(products.every((product) => product.collections[0].handle === "brottarskor")).toBe(true);
  });

  it("collectionProductsFiltersByDrop", async () => {
    const products = await source.collectionProducts("vanguard-series");
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((product) => product.collections[1].handle === "vanguard-series")).toBe(true);
  });

  it("collectionProductsFiltersByGroupOfCategories", async () => {
    const all = await source.allProducts();
    const group = await source.collectionProducts("kamp-och-brottning");
    expect(group.length).toBeGreaterThan(0);
    expect(group.length).toBeLessThan(all.length);
  });

  it("collectionProductsForAGroupAreTheProductsOfItsCategories", async () => {
    const group = await source.collectionProducts("utrustning");
    const memberCategories = ["vaskor", "knaskydd", "handdukar", "ledstod", "greppstrumpor"];
    expect(group).toHaveLength(36);
    expect(group.every((product) => memberCategories.includes(product.collections[0].handle))).toBe(true);
  });

  it("collectionProductsForTheHerrGroupIsEveryProduct", async () => {
    const all = await source.allProducts();
    expect(await source.collectionProducts("herr")).toEqual(all);
  });

  it("collectionProductsIsEmptyForUnknownHandle", async () => {
    expect(await source.collectionProducts("finns-inte")).toEqual([]);
  });

  it("searchMatchesTitleDescriptionAndCollectionTitles", async () => {
    const byTitle = await source.searchProducts("fightshorts");
    expect(byTitle.length).toBeGreaterThan(0);
    const byCategoryTitle = await source.searchProducts("Väskor");
    expect(byCategoryTitle).toHaveLength(8);
    const byDropTitle = await source.searchProducts("electric volt");
    expect(byDropTitle).toHaveLength(25);
    expect(byDropTitle.every((product) => product.collections[1].handle === "electric-volt")).toBe(true);
  });

  it("emptySearchReturnsEveryProduct", async () => {
    const all = await source.allProducts();
    expect(await source.searchProducts("  ")).toHaveLength(all.length);
  });

  it("eachSizeIsAVariantWithItsOwnId", async () => {
    const product = await source.productByHandle("apex-pro-performance-tee");
    expect(product?.variants.map((variant) => variant.title)).toEqual(["S", "M", "L", "XL", "2XL"]);
    expect(product?.variants[1].id).toBe("mock-variant:apex-pro-performance-tee:M");
  });

  it("oneSizeProductsHaveASingleVariant", async () => {
    const bags = await source.collectionProducts("vaskor");
    expect(bags[0].variants).toHaveLength(1);
    expect(bags[0].variants[0].title).toBe("One size");
  });

  it("variantsByIdReturnsTheVariantWithItsProductAndSkipsUnknownIds", async () => {
    const matches = await source.variantsById([
      "mock-variant:apex-pro-performance-tee:L",
      "mock-variant:saknas:M",
    ]);
    expect(matches).toHaveLength(1);
    expect(matches[0].variant.title).toBe("L");
    expect(matches[0].product.handle).toBe("apex-pro-performance-tee");
  });

  it("productsByHandlesKeepsTheRequestedOrderAndSkipsUnknownHandles", async () => {
    const products = await source.productsByHandles([
      "kinetic-combat-fightshorts",
      "saknas",
      "apex-pro-performance-tee",
    ]);
    expect(products.map((product) => product.handle)).toEqual([
      "kinetic-combat-fightshorts",
      "apex-pro-performance-tee",
    ]);
  });
});
