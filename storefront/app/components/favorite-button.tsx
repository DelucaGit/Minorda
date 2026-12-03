"use client";

import { IconHeart } from "@/app/components/icons";
import { usePreviewShop } from "@/app/components/preview-shop";

export function FavoriteButton({
  handle,
  className = "",
  plain = false,
}: {
  handle: string;
  className?: string;
  plain?: boolean;
}) {
  const shop = usePreviewShop();
  const saved = shop.isFavorite(handle);
  const look = plain
    ? "p-1 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] hover:opacity-70"
    : "rounded-full bg-white/90 p-2 text-[#111] shadow-sm hover:text-[#0047ff]";

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Ta bort från favoriter" : "Spara som favorit"}
      className={`${look} ${className}`}
      onClick={() => shop.toggleFavorite(handle)}
    >
      <IconHeart className={plain ? "h-6 w-6" : "h-5 w-5"} filled={saved} />
    </button>
  );
}
