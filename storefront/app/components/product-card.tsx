import Link from "next/link";

import { FavoriteButton } from "@/app/components/favorite-button";
import type { Product } from "@/app/lib/catalog";
import { formatMoney } from "@/app/lib/catalog/money";
import { productPath } from "@/app/lib/product-path";

type CardStyle = {
  frameTag: "li" | "article";
  frame: string;
  favoritePlain: boolean;
  media: string;
  image: string;
  details: string | null;
  titleTag: "h2" | "h3";
  title: string;
  subline: string | null;
  price: string;
};

const FAVORITE_POSITION = "absolute top-3 right-3 z-10";
const BADGE_STYLE = "absolute bottom-3 left-3 bg-white/90 px-2.5 py-1.5 text-[13px] font-medium";
const MISSING_IMAGE_TEXT = "Bild saknas";
const COLLECTION_SEPARATOR = " · ";

const cardStyles = {
  grid: {
    frameTag: "li",
    frame: "relative",
    favoritePlain: false,
    media: "mb-3 aspect-square overflow-hidden rounded-xl bg-white",
    image: "h-full w-full object-cover",
    details: "flex items-start justify-between gap-3",
    titleTag: "h2",
    title: "font-display font-bold group-hover:text-[#0047ff]",
    subline: null,
    price: "font-display shrink-0 font-bold",
  },
  rail: {
    frameTag: "article",
    frame:
      "relative w-[78%] shrink-0 snap-start sm:w-[calc(33.333%-5.333px)] lg:w-[calc(20%-6.4px)]",
    favoritePlain: true,
    media: "relative mb-3 aspect-[4/5] overflow-hidden bg-white",
    image:
      "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
    details: null,
    titleTag: "h3",
    title: "text-[14px] leading-snug font-semibold group-hover:underline",
    subline: "mt-0.5 text-[13px] text-[#707072]",
    price: "mt-2 text-[14px]",
  },
} satisfies Record<string, CardStyle>;

export type ProductCardLook = keyof typeof cardStyles;

function ProductImage({ product, className }: { product: Product; className: string }) {
  if (!product.image) {
    return (
      <span className="flex h-full w-full items-center justify-center text-[13px] text-[#707072]">
        {MISSING_IMAGE_TEXT}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={product.image.url} alt={product.image.alt} className={className} />
  );
}

function ProductDetails({ product, style }: { product: Product; style: CardStyle }) {
  const Title = style.titleTag;
  const content = (
    <>
      <Title className={style.title}>{product.title}</Title>
      {style.subline ? (
        <p className={style.subline}>
          {product.collections.map((collection) => collection.title).join(COLLECTION_SEPARATOR)}
        </p>
      ) : null}
      <p className={style.price}>{formatMoney(product.price)}</p>
    </>
  );

  if (style.details === null) return content;
  return <div className={style.details}>{content}</div>;
}

export function ProductCard({
  product,
  look,
  badge,
}: {
  product: Product;
  look: ProductCardLook;
  badge?: string;
}) {
  const style: CardStyle = cardStyles[look];
  const Frame = style.frameTag;

  return (
    <Frame className={style.frame}>
      <FavoriteButton
        handle={product.handle}
        plain={style.favoritePlain}
        className={FAVORITE_POSITION}
      />
      <Link href={productPath(product.handle)} className="group block">
        <div className={style.media}>
          <ProductImage product={product} className={style.image} />
          {badge ? <span className={BADGE_STYLE}>{badge}</span> : null}
        </div>
        <ProductDetails product={product} style={style} />
      </Link>
    </Frame>
  );
}
