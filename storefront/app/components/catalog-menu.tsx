import Link from "next/link";

import { collectionMenu } from "@/app/lib/taxonomy";

export function CatalogMenu({ current }: { current?: string }) {
  return (
    <nav className="mt-6 flex flex-wrap gap-2" aria-label="Kollektioner">
      {collectionMenu.map((link) => {
        const active = link.handle === (current ?? "");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              active ? "bg-[#111] text-white" : "bg-[#f5f5f5] hover:bg-[#e5e5e5]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
