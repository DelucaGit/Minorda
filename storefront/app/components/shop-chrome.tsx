"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function ShopChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/prototyper")) return null;
  return children;
}
