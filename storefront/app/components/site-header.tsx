import Link from "next/link";

import { HeaderShell } from "@/app/components/header-shell";
import { HeaderTools } from "@/app/components/header-tools";
import { IconPerson, IconSearch } from "@/app/components/icons";
import { usesShopifyCatalog } from "@/app/lib/catalog";
import { shopNav } from "@/app/lib/catalog-nav";

export function SiteHeader() {
  return (
    <HeaderShell>
      <aside className="border-b border-[#e5e5e5] bg-[#f5f5f5] text-[12px] group-data-[transparent]:border-transparent group-data-[transparent]:bg-transparent">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-[11px] font-bold tracking-tight uppercase">
              Black Friday
            </span>
            <span className="text-[#d4d4d4] group-data-[transparent]:text-white/40">|</span>
            <span className="text-[#707072] group-data-[transparent]:text-white/80">
              Just nu 30 % på alla produkter
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>{usesShopifyCatalog() ? "USD ($)" : "SEK"}</span>
            <span className="text-[#d4d4d4] group-data-[transparent]:text-white/40">|</span>
            <a className="hover:text-[#707072]" href="mailto:ops@minorda.com">
              Hjälp
            </a>
          </div>
        </div>
      </aside>

      <header className="border-b border-[#e5e5e5] group-data-[transparent]:border-transparent">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 px-6">
          <Link
            href="/"
            className="col-start-2 flex items-center gap-2"
            aria-label="Minorda hem"
          >
            <span
              aria-hidden="true"
              className="h-5 w-[34px] bg-current [mask:url(/minorda-mark.png)_center/contain_no-repeat]"
            />
            <span className="font-display text-xl font-bold tracking-tighter uppercase">
              Minorda
            </span>
          </Link>

          <div className="col-start-3 flex items-center justify-end gap-2">
            <form action="/search" className="hidden items-center sm:flex">
              <label className="flex items-center rounded-full bg-[#f5f5f5] px-3.5 py-1.5 group-data-[transparent]:bg-white/15 group-data-[transparent]:backdrop-blur-md">
                <IconSearch className="mr-2 h-5 w-5 text-[#707072] group-data-[transparent]:text-white/80" />
                <input
                  name="q"
                  type="search"
                  placeholder="Sök utrustning..."
                  className="w-28 bg-transparent text-[14px] outline-none placeholder:text-[#707072] lg:w-40 group-data-[transparent]:placeholder:text-white/80"
                />
              </label>
            </form>
            <HeaderTools />
            <span className="rounded-full p-2" aria-hidden="true">
              <IconPerson className="h-6 w-6" />
            </span>
          </div>
        </div>
        <nav className="hidden h-11 items-center justify-center gap-8 text-[14px] font-semibold lg:flex">
          {shopNav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="whitespace-nowrap underline-offset-4 hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
    </HeaderShell>
  );
}
