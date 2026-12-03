import Link from "next/link";
import { HeaderTools } from "@/app/components/header-tools";
import { shopNav } from "@/app/lib/catalog-nav";

export function MinimalHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#ececec] bg-white">
      <div className="mx-auto grid h-16 max-w-[1280px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-6 sm:px-10">
        <nav aria-label="Huvudmeny" className="hidden items-center gap-7 lg:flex">
          {shopNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-[14px] underline-offset-4 hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/prototyper/minimal"
          aria-label="Minorda hem"
          className="col-start-2 text-[15px] font-semibold uppercase tracking-[0.3em]"
        >
          Minorda
        </Link>
        <div className="col-start-3 flex items-center justify-end gap-5">
          <Link href="/search" className="text-[14px] underline-offset-4 hover:underline">
            Sök
          </Link>
          <HeaderTools />
        </div>
      </div>
    </header>
  );
}
