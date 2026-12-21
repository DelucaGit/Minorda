import type { CatalogSource } from "@/app/lib/catalog/catalog-source";
import type {
  CollectionRef,
  Money,
  Product,
  ProductVariant,
  VariantMatch,
} from "@/app/lib/catalog/product";

export const FEATURED_COLLECTION_HANDLE = "utvalda";
const FEATURED_COUNT = 10;
const COLLECTION_PRODUCT_COUNT = 50;
const ALL_PRODUCT_COUNT = 50;
const SEARCH_RESULT_COUNT = 12;
const DEFAULT_CURRENCY_CODE = "SEK";
export const STOREFRONT_COUNTRY_CODE = "SE";
const IN_COUNTRY_CONTEXT = `@inContext(country: ${STOREFRONT_COUNTRY_CODE})`;
const SHOPIFY_VARIANT_ID_PATTERN = /^gid:\/\/shopify\/ProductVariant\/\d+$/;
export const PRIVATE_TOKEN_HEADER = "Shopify-Storefront-Private-Token";
const CATALOG_REVALIDATE_SECONDS = 3600;
export const STOREFRONT_TIMEOUT_MS = 5000;

export type CachePolicy = "shared" | "per-visitor";

export type GraphQLRequest = {
  query: string;
  variables?: Record<string, unknown>;
  cachePolicy?: CachePolicy;
};

export type FetchJson = (
  endpoint: string,
  request: GraphQLRequest,
) => Promise<unknown>;

export type FetchStorefrontOptions = {
  timeoutMs?: number;
  privateToken?: string | null;
};

export type ShopifySourceOptions = {
  endpoint: string;
  fetchJson: FetchJson;
  currencyCode?: string;
};

type MoneyNode = { amount: string; currencyCode: string };

type VariantNode = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: MoneyNode;
};

type ProductNode = {
  id: string;
  handle: string;
  title: string;
  description?: string | null;
  featuredImage?: { url: string; altText?: string | null } | null;
  priceRange?: { minVariantPrice?: MoneyNode | null } | null;
  collections?: { nodes?: CollectionRef[] } | null;
  variants?: { nodes?: VariantNode[] } | null;
};

type VariantWithProductNode = VariantNode & { product?: ProductNode | null };

type ProductList = { nodes?: ProductNode[] } | null;

type StorefrontData = {
  products?: ProductList;
  product?: ProductNode | null;
  collection?: { products?: ProductList } | null;
  nodes?: Array<VariantWithProductNode | null>;
};

type ProductsByAlias = Record<string, ProductNode | null | undefined>;

type StorefrontPayload = {
  data?: unknown;
  errors?: Array<{ message?: string }>;
};

const VARIANT_FIELDS = `
  id
  title
  availableForSale
  price { amount currencyCode }
`;

const PRODUCT_FIELDS = `
  id
  handle
  title
  description
  featuredImage { url altText }
  priceRange { minVariantPrice { amount currencyCode } }
  collections(first: 10) { nodes { handle title } }
  variants(first: 50) { nodes { ${VARIANT_FIELDS} } }
`;

const PRODUCTS_QUERY = `query Products($first: Int!) ${IN_COUNTRY_CONTEXT} {
  products(first: $first) { nodes { ${PRODUCT_FIELDS} } }
}`;

const COLLECTION_PRODUCTS_QUERY = `query CollectionProducts($handle: String!, $first: Int!) ${IN_COUNTRY_CONTEXT} {
  collection(handle: $handle) {
    products(first: $first) { nodes { ${PRODUCT_FIELDS} } }
  }
}`;

const PRODUCT_FRAGMENT = `fragment ProductFields on Product { ${PRODUCT_FIELDS} }`;

function productAlias(index: number): string {
  return `product${index}`;
}

function handleVariable(index: number): string {
  return `handle${index}`;
}

function productsByHandlesQuery(count: number): string {
  const indexes = Array.from({ length: count }, (_, index) => index);
  const variableDefinitions = indexes
    .map((index) => `$${handleVariable(index)}: String!`)
    .join(", ");
  const productFields = indexes
    .map(
      (index) =>
        `${productAlias(index)}: product(handle: $${handleVariable(index)}) { ...ProductFields }`,
    )
    .join("\n  ");
  return `query ProductsByHandles(${variableDefinitions}) ${IN_COUNTRY_CONTEXT} {
  ${productFields}
}
${PRODUCT_FRAGMENT}`;
}

function productsByHandlesVariables(handles: string[]): Record<string, string> {
  return Object.fromEntries(handles.map((handle, index) => [handleVariable(index), handle]));
}

const PRODUCT_QUERY = `query Product($handle: String!) ${IN_COUNTRY_CONTEXT} {
  product(handle: $handle) { ${PRODUCT_FIELDS} }
}`;

const SEARCH_QUERY = `query SearchProducts($query: String!, $first: Int!) ${IN_COUNTRY_CONTEXT} {
  products(first: $first, query: $query) { nodes { ${PRODUCT_FIELDS} } }
}`;

const VARIANTS_QUERY = `query Variants($ids: [ID!]!) ${IN_COUNTRY_CONTEXT} {
  nodes(ids: $ids) {
    ... on ProductVariant {
      ${VARIANT_FIELDS}
      product { ${PRODUCT_FIELDS} }
    }
  }
}`;

function cacheOptions(policy: CachePolicy): RequestInit {
  if (policy === "per-visitor") return { cache: "no-store" };
  return { next: { revalidate: CATALOG_REVALIDATE_SECONDS } };
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

function unreachableReason(error: unknown, timeoutMs: number): string {
  if (isTimeout(error)) return `inget svar inom ${timeoutMs} ms`;
  return error instanceof Error ? error.message : String(error);
}

function storefrontHeaders(privateToken: string | null): Record<string, string> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (privateToken) headers[PRIVATE_TOKEN_HEADER] = privateToken;
  return headers;
}

export function isShopifyVariantId(id: string): boolean {
  return SHOPIFY_VARIANT_ID_PATTERN.test(id);
}

export async function fetchStorefrontJson(
  endpoint: string,
  { query, variables, cachePolicy = "shared" }: GraphQLRequest,
  { timeoutMs = STOREFRONT_TIMEOUT_MS, privateToken = null }: FetchStorefrontOptions = {},
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: storefrontHeaders(privateToken),
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(timeoutMs),
      ...cacheOptions(cachePolicy),
    });
  } catch (error) {
    throw new Error(`Kunde inte nå katalogen: ${unreachableReason(error, timeoutMs)}`);
  }

  if (!response.ok) {
    throw new Error(`Katalogen svarade ${response.status} ${response.statusText}`);
  }

  return response.json();
}

function toMoney(node: MoneyNode): Money {
  return { amount: Number(node.amount), currencyCode: node.currencyCode };
}

function toVariant(node: VariantNode): ProductVariant {
  return {
    id: node.id,
    title: node.title,
    availableForSale: node.availableForSale,
    price: toMoney(node.price),
  };
}

function lowestPrice(node: ProductNode, currencyCode: string): Money {
  const price = node.priceRange?.minVariantPrice ?? node.variants?.nodes?.[0]?.price;
  return price ? toMoney(price) : { amount: 0, currencyCode };
}

function toProduct(node: ProductNode, currencyCode: string): Product {
  const image = node.featuredImage;
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description ?? "",
    price: lowestPrice(node, currencyCode),
    image: image ? { url: image.url, alt: image.altText || node.title } : null,
    collections: (node.collections?.nodes ?? []).map(({ handle, title }) => ({
      handle,
      title,
    })),
    variants: (node.variants?.nodes ?? []).map(toVariant),
  };
}

function isVariantWithProduct(
  node: VariantWithProductNode | null,
): node is VariantWithProductNode & { product: ProductNode } {
  return Boolean(node?.id && node.product);
}

function graphQLErrorMessage(payload: StorefrontPayload): string | null {
  if (!payload.errors?.length) return null;
  const message = payload.errors
    .map((error) => error.message)
    .filter(Boolean)
    .join("; ");
  return message || "Katalogen returnerade ett fel";
}

export function createShopifySource({
  endpoint,
  fetchJson,
  currencyCode = DEFAULT_CURRENCY_CODE,
}: ShopifySourceOptions): CatalogSource {
  async function request<Data = StorefrontData>(
    query: string,
    variables: Record<string, unknown>,
    cachePolicy: CachePolicy = "shared",
  ): Promise<Partial<Data>> {
    const payload = (await fetchJson(endpoint, { query, variables, cachePolicy })) as StorefrontPayload;
    const errorMessage = graphQLErrorMessage(payload);
    if (errorMessage) throw new Error(errorMessage);
    return (payload.data ?? {}) as Partial<Data>;
  }

  function toProducts(list: ProductList | undefined): Product[] {
    return (list?.nodes ?? []).map((node) => toProduct(node, currencyCode));
  }

  async function firstProducts(first: number): Promise<Product[]> {
    const data = await request(PRODUCTS_QUERY, { first });
    return toProducts(data.products);
  }

  async function collectionProducts(handle: string, first: number): Promise<Product[]> {
    const data = await request(COLLECTION_PRODUCTS_QUERY, { handle, first });
    return toProducts(data.collection?.products);
  }

  async function productByHandle(handle: string): Promise<Product | null> {
    const data = await request(PRODUCT_QUERY, { handle });
    return data.product ? toProduct(data.product, currencyCode) : null;
  }

  return {
    currencyCode,
    allProducts() {
      return firstProducts(ALL_PRODUCT_COUNT);
    },
    async featuredProducts() {
      const featured = await collectionProducts(FEATURED_COLLECTION_HANDLE, FEATURED_COUNT);
      if (featured.length > 0) return featured;
      return firstProducts(FEATURED_COUNT);
    },
    collectionProducts(handle) {
      return collectionProducts(handle, COLLECTION_PRODUCT_COUNT);
    },
    productByHandle,
    async productsByHandles(handles) {
      if (handles.length === 0) return [];
      const data = await request<ProductsByAlias>(
        productsByHandlesQuery(handles.length),
        productsByHandlesVariables(handles),
        "per-visitor",
      );
      return handles.flatMap((_, index) => {
        const node = data[productAlias(index)];
        return node ? [toProduct(node, currencyCode)] : [];
      });
    },
    async searchProducts(query) {
      const data = await request(
        SEARCH_QUERY,
        { query, first: SEARCH_RESULT_COUNT },
        "per-visitor",
      );
      return toProducts(data.products);
    },
    async variantsById(ids): Promise<VariantMatch[]> {
      const wellFormedIds = ids.filter(isShopifyVariantId);
      if (wellFormedIds.length === 0) return [];
      const data = await request(VARIANTS_QUERY, { ids: wellFormedIds }, "per-visitor");
      return (data.nodes ?? []).filter(isVariantWithProduct).map((node) => ({
        variant: toVariant(node),
        product: toProduct(node.product, currencyCode),
      }));
    },
  };
}
