"use client";

import { IconHeart } from "@/app/components/icons";
import { useFavorites } from "@/app/components/use-favorites";

export function FavoriteButton({
  handle,
  className = "",
  plain = false,
}: {
  handle: string;
  className?: string;
  plain?: boolean;
}) {
  const favorites = useFavorites();
  const saved = favorites.isFavorite(handle);
  const look = plain
    ? "p-1 text-[#111111] hover:opacity-70"
    : "rounded-full bg-white/90 p-2 text-[#111] shadow-sm hover:text-[#0047ff]";

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Ta bort från favoriter" : "Spara som favorit"}
      className={`${look} ${className}`}
      onClick={() => favorites.toggle(handle)}
    >
      <IconHeart className={plain ? "h-6 w-6" : "h-5 w-5"} filled={saved} />
    </button>
  );
}
