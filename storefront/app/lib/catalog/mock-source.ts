import type { CatalogSource } from "@/app/lib/catalog/catalog-source";
import type { Product, VariantMatch } from "@/app/lib/catalog/product";
import {
  featuredMockProducts,
  mockWrestlingProducts,
} from "@/app/lib/mock-products";
import { resolveCollection } from "@/app/lib/taxonomy";

const MOCK_CURRENCY_CODE = "SEK";

type MockCatalogData = {
  products: Product[];
  featured: Product[];
};

function filterByCollection(products: Product[], handle: string): Product[] {
  const collection = resolveCollection(handle);
  if (!collection) return [];
  const memberHandles = new Set(collection.memberHandles);
  return products.filter((product) =>
    product.collections.some((membership) => memberHandles.has(membership.handle)),
  );
}

function searchableText(product: Product): string {
  return [
    product.title,
    product.description,
    ...product.collections.map((collection) => collection.title),
  ]
    .join(" ")
    .toLowerCase();
}

function indexVariants(products: Product[]): Map<string, VariantMatch> {
  const index = new Map<string, VariantMatch>();
  for (const product of products) {
    for (const variant of product.variants) {
      index.set(variant.id, { variant, product });
    }
  }
  return index;
}

export function createMockSource(
  data: MockCatalogData = {
    products: mockWrestlingProducts,
    featured: featuredMockProducts,
  },
): CatalogSource {
  const { products, featured } = data;
  const byHandle = new Map(products.map((product) => [product.handle, product]));
  const variantIndex = indexVariants(products);

  return {
    currencyCode: MOCK_CURRENCY_CODE,
    async allProducts() {
      return products;
    },
    async featuredProducts() {
      return featured;
    },
    async collectionProducts(handle) {
      return filterByCollection(products, handle);
    },
    async productByHandle(handle) {
      return byHandle.get(handle) ?? null;
    },
    async productsByHandles(handles) {
      return handles.flatMap((handle) => byHandle.get(handle) ?? []);
    },
    async searchProducts(query) {
      const needle = query.trim().toLowerCase();
      if (!needle) return products;
      return products.filter((product) => searchableText(product).includes(needle));
    },
    async variantsById(ids) {
      return ids.flatMap((id) => variantIndex.get(id) ?? []);
    },
  };
}
