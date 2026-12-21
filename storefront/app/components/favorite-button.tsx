"use client";

import { IconHeart } from "@/app/components/icons";
import { useFavorites } from "@/app/components/use-favorites";
import { MAX_FAVORITES } from "@/app/lib/favorites/favorite-handles";

const SAVE_LABEL = "Spara som favorit";
const REMOVE_LABEL = "Ta bort från favoriter";
const FULL_LABEL = `Du har redan ${MAX_FAVORITES} favoriter. Ta bort en för att spara den här.`;

function buttonLabel(saved: boolean, full: boolean): string {
  if (saved) return REMOVE_LABEL;
  return full ? FULL_LABEL : SAVE_LABEL;
}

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
  const label = buttonLabel(saved, favorites.isFull);
  const look = plain
    ? "p-1 text-[#111111] hover:opacity-70"
    : "rounded-full bg-white/90 p-2 text-[#111] shadow-sm hover:text-[#0047ff]";

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`${look} ${className}`}
      onClick={() => favorites.toggle(handle)}
    >
      <IconHeart className={plain ? "h-6 w-6" : "h-5 w-5"} filled={saved} />
    </button>
  );
}
