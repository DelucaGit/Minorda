import type { CatalogSource } from "@/app/lib/catalog/catalog-source";
import { createMockSource } from "@/app/lib/catalog/mock-source";
import {
  createShopifySource,
  fetchStorefrontJson,
  type FetchJson,
} from "@/app/lib/catalog/shopify-source";
import {
  storeSource,
  storefrontEndpoint,
  storefrontPrivateToken,
} from "@/app/lib/store-source";

export type { CatalogSource } from "@/app/lib/catalog/catalog-source";
export type {
  CollectionRef,
  Money,
  Product,
  ProductImage,
  ProductVariant,
  VariantMatch,
} from "@/app/lib/catalog/product";
export { formatMoney } from "@/app/lib/catalog/money";

let chosenSource: CatalogSource | null = null;

function storefrontFetcher(privateToken: string | null): FetchJson {
  return (endpoint, request) => fetchStorefrontJson(endpoint, request, { privateToken });
}

function createSource(): CatalogSource {
  if (storeSource() === "shopify") {
    return createShopifySource({
      endpoint: storefrontEndpoint(),
      fetchJson: storefrontFetcher(storefrontPrivateToken()),
    });
  }
  return createMockSource();
}

export function catalog(): CatalogSource {
  chosenSource ??= createSource();
  return chosenSource;
}
