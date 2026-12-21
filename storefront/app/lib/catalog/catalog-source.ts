import type { Product, VariantMatch } from "@/app/lib/catalog/product";

export type CatalogSource = {
  currencyCode: string;
  allProducts(): Promise<Product[]>;
  featuredProducts(): Promise<Product[]>;
  collectionProducts(handle: string): Promise<Product[]>;
  productByHandle(handle: string): Promise<Product | null>;
  productsByHandles(handles: string[]): Promise<Product[]>;
  searchProducts(query: string): Promise<Product[]>;
  variantsById(ids: string[]): Promise<VariantMatch[]>;
};
