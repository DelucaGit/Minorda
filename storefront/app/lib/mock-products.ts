import type { Product, ProductVariant } from "@/app/lib/catalog/product";
import { designPhotos } from "@/app/lib/home-design";
import { dropCollections, requireCollection } from "@/app/lib/taxonomy";

const { rashguard, singletWorn, singletFlat, shortsFlat, shoeMacro, story: storyImage } = designPhotos;
const teeOnWhite = "/products/traningstroja.webp";
const shortsOnWhite = "/products/fightshorts.webp";
const shoeOnWhite = "/products/brottarsko.webp";

const MOCK_CURRENCY_CODE = "SEK";
const featuredCategoryHandles = ["traningstrojor", "brottarshorts", "brottarskor"];
const FEATURED_COUNT = 10;

const apparelSizes = ["S", "M", "L", "XL", "2XL"];
const shoeSizes = ["40", "41", "42", "43", "44", "45"];
const lines = ["Apex", "Vanguard", "Volt", "Iron Forge", "Kinetic", "Cobalt", "Dual Ply", "Mat Flex", "NCAA", "Split Hem"];
const marks = ["Pro", "Elite", "Comp", "Mat", "Grip", "Core", "Tour", "Club", "Open", "Prime"];

type CategoryPlan = {
  handle: string;
  noun: string;
  count: number;
  price: number;
  images: string[];
  sizes: string[];
  first?: { handle: string; title: string };
};

const categories: CategoryPlan[] = [
  { handle: "brottarskor", noun: "Brottarsko", count: 8, price: 1190, images: [shoeOnWhite], sizes: shoeSizes },
  { handle: "mattskor", noun: "Mattsko", count: 8, price: 1090, images: [shoeOnWhite], sizes: shoeSizes },
  {
    handle: "tavlingstrikåer",
    noun: "Brottartrikå",
    count: 10,
    price: 920,
    images: [singletWorn, singletFlat],
    sizes: apparelSizes,
    first: { handle: "vanguard-elite-brottartrika", title: "Vanguard Elite Brottartrikå" },
  },
  { handle: "greppstrumpor", noun: "Greppstrumpa", count: 6, price: 149, images: [shoeMacro], sizes: ["S", "M", "L"] },
  { handle: "rashguards", noun: "Rashguard", count: 10, price: 799, images: [teeOnWhite], sizes: apparelSizes },
  {
    handle: "brottarshorts",
    noun: "Fightshorts",
    count: 10,
    price: 599,
    images: [shortsOnWhite],
    sizes: apparelSizes,
    first: { handle: "kinetic-combat-fightshorts", title: "Kinetic Combat Fightshorts" },
  },
  {
    handle: "traningstrojor",
    noun: "Träningströja",
    count: 10,
    price: 649,
    images: [teeOnWhite],
    sizes: apparelSizes,
    first: { handle: "apex-pro-performance-tee", title: "Apex Pro Performance Tee" },
  },
  { handle: "trikaset", noun: "Trikåset", count: 8, price: 1290, images: [singletFlat, singletWorn], sizes: apparelSizes },
  { handle: "vaskor", noun: "Väska", count: 8, price: 499, images: [storyImage], sizes: ["One size"] },
  { handle: "knaskydd", noun: "Knäskydd", count: 8, price: 349, images: [shortsFlat], sizes: ["S", "M", "L"] },
  { handle: "handdukar", noun: "Handduk", count: 7, price: 199, images: [storyImage], sizes: ["One size"] },
  { handle: "ledstod", noun: "Ledstöd", count: 7, price: 299, images: [rashguard], sizes: ["S", "M", "L"] },
];

function slug(value: string): string {
  return value
    .toLowerCase()
    .replaceAll("å", "a")
    .replaceAll("ä", "a")
    .replaceAll("ö", "o")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function sek(amount: number) {
  return { amount, currencyCode: MOCK_CURRENCY_CODE };
}

function variantsFor(handle: string, sizes: string[], amount: number): ProductVariant[] {
  return sizes.map((size) => ({
    id: `mock-variant:${handle}:${size}`,
    title: size,
    availableForSale: true,
    price: sek(amount),
  }));
}

function buildProducts(): Product[] {
  const products: Product[] = [];
  let index = 0;

  for (const category of categories) {
    for (let item = 0; item < category.count; item += 1) {
      const line = lines[item % lines.length];
      const mark = marks[item % marks.length];
      const drop = dropCollections[index % dropCollections.length];
      const title = item === 0 && category.first
        ? category.first.title
        : `${line} ${mark} ${category.noun}`;
      const handle = item === 0 && category.first
        ? category.first.handle
        : slug(`${title}-${category.handle}`);
      const amount = category.price + (item % 5) * 50;
      const imageUrl = category.images[item % category.images.length];

      products.push({
        id: `mock-${handle}`,
        handle,
        title,
        description: `${title} för brottning och kamp. Tillhör ${drop.title}.`,
        price: sek(amount),
        image: { url: imageUrl, alt: title },
        collections: [
          { handle: category.handle, title: requireCollection(category.handle).title },
          { handle: drop.handle, title: drop.title },
        ],
        variants: variantsFor(handle, category.sizes, amount),
      });
      index += 1;
    }
  }

  return products;
}

export const mockWrestlingProducts = buildProducts();

function categoryHandleOf(product: Product): string | undefined {
  return product.collections[0]?.handle;
}

function takeTurnsBetweenCategories(products: Product[]): Product[] {
  const queues = featuredCategoryHandles.map((handle) =>
    products.filter((product) => categoryHandleOf(product) === handle),
  );
  const featured: Product[] = [];
  for (let round = 0; featured.length < FEATURED_COUNT; round += 1) {
    const productsThisRound = queues.map((queue) => queue[round]).filter(Boolean);
    if (productsThisRound.length === 0) break;
    featured.push(...productsThisRound);
  }
  return featured.slice(0, FEATURED_COUNT);
}

export const featuredMockProducts = takeTurnsBetweenCategories(mockWrestlingProducts);
