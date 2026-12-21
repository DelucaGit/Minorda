import type { CatalogSource } from "@/app/lib/catalog/catalog-source";
import { createMockSource } from "@/app/lib/catalog/mock-source";
import {
  createShopifySource,
  fetchStorefrontJson,
} from "@/app/lib/catalog/shopify-source";
import { storeSource } from "@/app/lib/store-source";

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

const STOREFRONT_ENDPOINT =
  "https://apparel-athleisure.mock.shop/api/2026-10/graphql.json";

let chosenSource: CatalogSource | null = null;

function createSource(): CatalogSource {
  if (storeSource() === "shopify") {
    return createShopifySource({
      endpoint: STOREFRONT_ENDPOINT,
      fetchJson: fetchStorefrontJson,
    });
  }
  return createMockSource();
}

export function catalog(): CatalogSource {
  chosenSource ??= createSource();
  return chosenSource;
}
