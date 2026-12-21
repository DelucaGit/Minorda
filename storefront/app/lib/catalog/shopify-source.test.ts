import { describe, expect, it } from "vitest";

import {
  createShopifySource,
  FEATURED_COLLECTION_HANDLE,
  STOREFRONT_COUNTRY_CODE,
  type GraphQLRequest,
} from "@/app/lib/catalog/shopify-source";

const ENDPOINT = "https://example.test/api/graphql.json";

const hoodieNode = {
  id: "gid://shopify/Product/1",
  handle: "hoodie",
  title: "Hoodie",
  description: "Varm tröja",
  featuredImage: { url: "https://cdn.example.test/hoodie.jpg", altText: null },
  priceRange: { minVariantPrice: { amount: "35.0", currencyCode: "USD" } },
  collections: { nodes: [{ handle: "tops", title: "Tops" }] },
  variants: {
    nodes: [
      {
        id: "gid://shopify/ProductVariant/11",
        title: "S",
        availableForSale: true,
        price: { amount: "35.0", currencyCode: "USD" },
      },
      {
        id: "gid://shopify/ProductVariant/12",
        title: "M",
        availableForSale: false,
        price: { amount: "37.5", currencyCode: "USD" },
      },
    ],
  },
};

const capNode = {
  ...hoodieNode,
  id: "gid://shopify/Product/2",
  handle: "cap",
  title: "Cap",
  featuredImage: null,
  collections: { nodes: [] },
  variants: { nodes: [] },
};

function fakeFetch(respond: (request: GraphQLRequest) => unknown) {
  const requests: GraphQLRequest[] = [];
  const fetchJson = async (endpoint: string, request: GraphQLRequest) => {
    expect(endpoint).toBe(ENDPOINT);
    requests.push(request);
    return respond(request);
  };
  return { fetchJson, requests };
}

describe("shopify catalog source", () => {
  it("mapsAStorefrontProductToProductWithVariantsAndCollections", async () => {
    const { fetchJson } = fakeFetch(() => ({ data: { product: hoodieNode } }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect(await source.productByHandle("hoodie")).toEqual({
      id: "gid://shopify/Product/1",
      handle: "hoodie",
      title: "Hoodie",
      description: "Varm tröja",
      price: { amount: 35, currencyCode: "USD" },
      image: { url: "https://cdn.example.test/hoodie.jpg", alt: "Hoodie" },
      collections: [{ handle: "tops", title: "Tops" }],
      variants: [
        {
          id: "gid://shopify/ProductVariant/11",
          title: "S",
          availableForSale: true,
          price: { amount: 35, currencyCode: "USD" },
        },
        {
          id: "gid://shopify/ProductVariant/12",
          title: "M",
          availableForSale: false,
          price: { amount: 37.5, currencyCode: "USD" },
        },
      ],
    });
  });

  it("productQueryAsksForVariantsCollectionsImageAndPrice", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: { product: null } }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect(await source.productByHandle("saknas")).toBeNull();
    expect(requests[0].variables).toEqual({ handle: "saknas" });
    expect(requests[0].query).toContain("variants(first: 50)");
    expect(requests[0].query).toContain("collections(first: 10)");
    expect(requests[0].query).toContain("featuredImage");
    expect(requests[0].query).toContain("minVariantPrice");
  });

  it("missingImageBecomesNull", async () => {
    const { fetchJson } = fakeFetch(() => ({ data: { product: capNode } }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    const cap = await source.productByHandle("cap");
    expect(cap?.image).toBeNull();
    expect(cap?.variants).toEqual([]);
  });

  it("featuredProductsReadTheFeaturedCollection", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({
      data: { collection: { products: { nodes: [hoodieNode] } } },
    }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    const featured = await source.featuredProducts();
    expect(featured.map((product) => product.handle)).toEqual(["hoodie"]);
    expect(requests).toHaveLength(1);
    expect(requests[0].variables).toEqual({ handle: FEATURED_COLLECTION_HANDLE, first: 10 });
  });

  it("featuredProductsFallBackToTheFirstTenProductsWhenTheCollectionIsMissing", async () => {
    const { fetchJson, requests } = fakeFetch((request) =>
      request.query.includes("collection(")
        ? { data: { collection: null } }
        : { data: { products: { nodes: [hoodieNode, capNode] } } },
    );
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    const featured = await source.featuredProducts();
    expect(featured.map((product) => product.handle)).toEqual(["hoodie", "cap"]);
    expect(requests[1].variables).toEqual({ first: 10 });
  });

  it("featuredProductsFallBackWhenTheCollectionIsEmpty", async () => {
    const { fetchJson } = fakeFetch((request) =>
      request.query.includes("collection(")
        ? { data: { collection: { products: { nodes: [] } } } }
        : { data: { products: { nodes: [capNode] } } },
    );
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect((await source.featuredProducts()).map((product) => product.handle)).toEqual(["cap"]);
  });

  it("collectionProductsAskShopifyForTheCollectionByHandle", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({
      data: { collection: { products: { nodes: [hoodieNode] } } },
    }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    const products = await source.collectionProducts("tops");
    expect(products.map((product) => product.handle)).toEqual(["hoodie"]);
    expect(requests[0].query).toContain("collection(handle: $handle)");
    expect(requests[0].variables).toEqual({ handle: "tops", first: 50 });
  });

  it("unknownCollectionGivesNoProducts", async () => {
    const { fetchJson } = fakeFetch(() => ({ data: { collection: null } }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect(await source.collectionProducts("saknas")).toEqual([]);
  });

  it("variantsByIdReadsVariantNodesWithTheirProduct", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({
      data: {
        nodes: [
          { ...hoodieNode.variants.nodes[1], product: hoodieNode },
          null,
        ],
      },
    }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    const matches = await source.variantsById(["gid://shopify/ProductVariant/12", "gid://shopify/ProductVariant/99"]);
    expect(requests[0].query).toContain("nodes(ids: $ids)");
    expect(requests[0].query).toContain("... on ProductVariant");
    expect(matches).toHaveLength(1);
    expect(matches[0].variant).toEqual({
      id: "gid://shopify/ProductVariant/12",
      title: "M",
      availableForSale: false,
      price: { amount: 37.5, currencyCode: "USD" },
    });
    expect(matches[0].product.handle).toBe("hoodie");
  });

  it("variantsByIdSkipsTheRequestForAnEmptyList", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: {} }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect(await source.variantsById([])).toEqual([]);
    expect(requests).toHaveLength(0);
  });

  it("searchPassesTheQueryToShopify", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: { products: { nodes: [hoodieNode] } } }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect((await source.searchProducts("hoodie")).map((product) => product.handle)).toEqual(["hoodie"]);
    expect(requests[0].variables).toEqual({ query: "hoodie", first: 12 });
  });

  it("graphQLErrorsBecomeAnError", async () => {
    const { fetchJson } = fakeFetch(() => ({ errors: [{ message: "Throttled" }] }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    await expect(source.allProducts()).rejects.toThrow("Throttled");
  });

  it("productsByHandlesAsksForAllHandlesInOneUpstreamRequest", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({
      data: { product0: capNode, product1: null, product2: hoodieNode },
    }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    const products = await source.productsByHandles(["cap", "saknas", "hoodie"]);
    expect(requests).toHaveLength(1);
    expect(products.map((product) => product.handle)).toEqual(["cap", "hoodie"]);
  });

  it("productsByHandlesPassesHandlesAsVariablesUnderIndexedAliases", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: {} }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    await source.productsByHandles(["cap", "hoodie"]);
    expect(requests[0].variables).toEqual({ handle0: "cap", handle1: "hoodie" });
    expect(requests[0].query).toContain("product0: product(handle: $handle0)");
    expect(requests[0].query).toContain("product1: product(handle: $handle1)");
    expect(requests[0].query).not.toContain("hoodie");
  });

  it("productsByHandlesSkipsTheRequestForAnEmptyList", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: {} }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect(await source.productsByHandles([])).toEqual([]);
    expect(requests).toHaveLength(0);
  });

  it("visitorKeyedLookupsAreNotCachedButListingsAre", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: {} }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    await source.searchProducts("hoodie");
    await source.variantsById(["gid://shopify/ProductVariant/11"]);
    await source.productsByHandles(["hoodie"]);
    await source.allProducts();
    await source.collectionProducts("tops");
    await source.productByHandle("hoodie");

    expect(requests.map((request) => request.cachePolicy)).toEqual([
      "per-visitor",
      "per-visitor",
      "per-visitor",
      "shared",
      "shared",
      "shared",
    ]);
  });

  it("currencyCodeDefaultsToSekAndCanBeConfigured", () => {
    const { fetchJson } = fakeFetch(() => ({ data: {} }));
    expect(createShopifySource({ endpoint: ENDPOINT, fetchJson }).currencyCode).toBe("SEK");
    expect(createShopifySource({ endpoint: ENDPOINT, fetchJson, currencyCode: "EUR" }).currencyCode).toBe("EUR");
  });

  it("variantsByIdDropsMalformedIdsBeforeAskingShopify", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: { nodes: [] } }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    await source.variantsById([
      "gid://shopify/ProductVariant/12",
      "gid://shopify/Product/1",
      "gid://shopify/ProductVariant/12abc",
      "gid://shopify/ProductVariant/",
      "12",
      "gid://shopify/ProductVariant/13\n",
    ]);
    expect(requests).toHaveLength(1);
    expect(requests[0].variables).toEqual({ ids: ["gid://shopify/ProductVariant/12"] });
  });

  it("variantsByIdSkipsTheRequestWhenNoIdIsWellFormed", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: {} }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    expect(await source.variantsById(["not-an-id", "gid://shopify/ProductVariant/x"])).toEqual([]);
    expect(requests).toHaveLength(0);
  });

  it("everyQueryAsksForSwedishPricesAndAvailability", async () => {
    const { fetchJson, requests } = fakeFetch(() => ({ data: {} }));
    const source = createShopifySource({ endpoint: ENDPOINT, fetchJson });

    await source.allProducts();
    await source.collectionProducts("tops");
    await source.productByHandle("hoodie");
    await source.productsByHandles(["hoodie"]);
    await source.searchProducts("hoodie");
    await source.variantsById(["gid://shopify/ProductVariant/11"]);

    expect(requests).toHaveLength(6);
    for (const request of requests) {
      expect(request.query).toContain(`@inContext(country: ${STOREFRONT_COUNTRY_CODE})`);
    }
    expect(STOREFRONT_COUNTRY_CODE).toBe("SE");
  });
});
