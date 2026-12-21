export type Money = { amount: number; currencyCode: string };

export type ProductImage = { url: string; alt: string };

export type CollectionRef = { handle: string; title: string };

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  description: string;
  price: Money;
  image: ProductImage | null;
  collections: CollectionRef[];
  variants: ProductVariant[];
};

export type VariantMatch = { variant: ProductVariant; product: Product };
