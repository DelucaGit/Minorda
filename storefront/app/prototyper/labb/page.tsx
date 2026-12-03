import Link from "next/link";
import type { ReactNode } from "react";

import { FavoriteButton } from "@/app/components/favorite-button";
import { HeaderTools } from "@/app/components/header-tools";
import { IconPerson, IconSearch } from "@/app/components/icons";
import type { CatalogProduct } from "@/app/lib/catalog";
import { footerColumns, shopNav } from "@/app/lib/catalog-nav";
import {
  brandLogo,
  categoryTiles,
  heroImage,
  spotlightCards,
} from "@/app/lib/home-design";
import { WithHomeProducts } from "@/app/prototyper/with-home-products";

export const metadata = { title: "Minorda – Prototyp C: Labb" };

const line = "border-[#dcdcdc]";

const heroSpecs = [
  ["Tyg", "4-vägs stretch"],
  ["Sömmar", "Platta, dubbla"],
  ["Godkänd", "UWW och NCAA"],
];

const clubSteps = [
  ["01", "Berätta", "Antal, plagg och färger."],
  ["02", "Design", "Vi skickar ett utkast."],
  ["03", "Leverans", "Klart till säsongen."],
];

export default function LabbPage() {
  return (
    <div className="font-display bg-white text-[#111111]">
      <LabbHeader />
      <WithHomeProducts render={(products) => <LabbHome products={products} />} />
      <LabbFooter />
    </div>
  );
}

function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-labb text-[11px] tracking-wider uppercase ${className}`}>{children}</span>
  );
}

function SectionBar({ index, title, link }: { index: string; title: string; link?: { href: string; label: string } }) {
  return (
    <div className={`grid grid-cols-[80px_1fr_auto] items-center border-b ${line}`}>
      <Label className={`flex h-full items-center border-r px-4 py-5 text-[#8d8d8d] ${line}`}>[{index}]</Label>
      <h2 className="px-5 text-[24px] font-bold tracking-tight uppercase sm:text-[30px]">{title}</h2>
      {link ? (
        <Link href={link.href} className={`flex h-full items-center border-l px-5 hover:bg-[#c1f100] ${line}`}>
          <Label>{link.label} ↗</Label>
        </Link>
      ) : null}
    </div>
  );
}

function LabbHeader() {
  return (
    <header className={`sticky top-0 z-40 border-b bg-white ${line}`}>
      <div className={`grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch border-b ${line}`}>
        <div className="flex items-center gap-4 px-6">
          <Label className="text-[#707072]">SE / SEK</Label>
          <Label className="hidden text-[#707072] md:inline">Fri frakt över 990 kr</Label>
        </div>
        <Link
          href="/prototyper/labb"
          className={`flex items-center gap-2 border-x px-10 ${line}`}
          aria-label="Minorda hem"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brandLogo.src} alt="" className="h-7 w-auto" />
          <span className="text-xl font-bold tracking-tighter uppercase">Minorda</span>
        </Link>
        <div className="flex items-center justify-end gap-1 px-4">
          <IconSearch className="mr-2 h-5 w-5" />
          <HeaderTools />
          <span className="p-2" aria-hidden="true">
            <IconPerson className="h-6 w-6" />
          </span>
        </div>
      </div>
      <nav className="hidden grid-cols-4 lg:grid">
        {shopNav.map((item, index) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center justify-center gap-3 border-r py-3 text-[14px] font-semibold last:border-r-0 hover:bg-[#f4f4f4] ${line}`}
          >
            <Label className="text-[#9a9a9a]">0{index + 1}</Label>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function LabbHome({ products }: { products: CatalogProduct[] }) {
  return (
    <main className={`mx-auto max-w-[1440px] border-x ${line}`}>
      <section className={`grid border-b md:grid-cols-[3fr_2fr] ${line}`}>
        <div className={`relative h-[280px] border-b sm:h-[360px] md:h-auto md:min-h-[400px] md:border-r md:border-b-0 ${line}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage.src} alt={heroImage.alt} className="absolute inset-0 h-full w-full object-cover" />
          <Label className="absolute top-4 left-4 text-[#c1f100]">[ SS26 / Kamp och brottning ]</Label>
          <Label className="absolute right-4 bottom-4 text-[#c1f100]">Art. MN-001</Label>
        </div>
        <div className="flex flex-col justify-between">
          <div className="p-8 lg:p-10">
            <Label className="text-[#8d8d8d]">Minorda / Pro Combat</Label>
            <h1 className="mt-4 text-[36px] leading-[0.95] font-bold tracking-tight uppercase sm:text-[44px] xl:text-[54px]">
              Progress isn&apos;t linear.
              <br />
              Rise is never flat.
            </h1>
            <p className="mt-5 max-w-md text-[15px] text-[#4a4a4d]">
              Kläder för brottare och kampsportare, testade på mattan innan de når butiken.
            </p>
          </div>
          <dl className={`grid grid-cols-3 border-t ${line}`}>
            {heroSpecs.map(([term, value]) => (
              <div key={term} className={`border-r p-4 last:border-r-0 ${line}`}>
                <dt><Label className="text-[#8d8d8d]">{term}</Label></dt>
                <dd className="mt-1 text-[14px] font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href="#kategorier"
            className="flex items-center justify-between bg-[#0047ff] px-8 py-5 text-[15px] font-bold tracking-wide text-white uppercase hover:bg-[#0039cc]"
          >
            Shoppa nu <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section id="kategorier" className="scroll-mt-28">
        <SectionBar index="01" title="Handla efter kategori" />
        <div className={`grid grid-cols-2 border-b lg:grid-cols-4 ${line}`}>
          {categoryTiles.map((tile, index) => (
            <Link
              key={tile.label}
              href={tile.href}
              className={`group border-r border-b p-4 lg:border-b-0 [&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:last:border-r-0 ${line}`}
            >
              <div className="flex items-center justify-between pb-3">
                <Label className="text-[#8d8d8d]">0{index + 1}</Label>
                <Label className="group-hover:text-[#0047ff]">Visa ↗</Label>
              </div>
              <div className="aspect-[4/5] overflow-hidden bg-[#f4f4f4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tile.image} alt={tile.label} className="h-full w-full object-cover grayscale-[30%] group-hover:grayscale-0" />
              </div>
              <p className="pt-3 text-[16px] font-bold uppercase">{tile.label}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="produkter" className="scroll-mt-28">
        <SectionBar
          index="02"
          title="Populärt just nu"
          link={{ href: "/collections", label: `Visa alla ${products.length}` }}
        />
        <div className={`grid grid-cols-2 border-b lg:grid-cols-4 ${line}`}>
          {products.slice(0, 8).map((product, index) => (
            <article
              key={product.id}
              className={`relative border-r border-b [&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0 lg:[&:nth-last-child(-n+4)]:border-b-0 ${line}`}
            >
              <FavoriteButton handle={product.handle} className="absolute top-10 right-3 z-10" />
              <Link href={`/products/${product.handle}`} className="group block p-4 hover:bg-[#f7f7f7]">
                <div className="flex justify-between pb-3">
                  <Label className="text-[#8d8d8d]">Art. {String(index + 1).padStart(3, "0")}</Label>
                  <Label>{product.price}</Label>
                </div>
                <div className="aspect-square overflow-hidden bg-[#f4f4f4]">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.imageUrl} alt={product.imageAlt} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <h3 className="pt-3 text-[15px] leading-snug font-bold uppercase">{product.title}</h3>
                <Label className="mt-3 block border border-[#111111] py-2 text-center group-hover:border-[#c1f100] group-hover:bg-[#c1f100]">
                  Välj storlek
                </Label>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="senaste" className="scroll-mt-28">
        <SectionBar index="03" title="Det senaste inom Minorda" />
        <ul className={`border-b ${line}`}>
          {spotlightCards.map((card, index) => (
            <li key={card.title} className={`border-b last:border-b-0 ${line}`}>
              <Link
                href={card.href}
                className="group grid grid-cols-[80px_140px_1fr] items-center gap-0 hover:bg-[#f7f7f7] sm:grid-cols-[80px_220px_1fr_auto]"
              >
                <Label className={`flex h-full items-center border-r px-4 text-[#8d8d8d] ${line}`}>0{index + 1}</Label>
                <div className="relative h-[120px] overflow-hidden sm:h-[150px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={card.image} alt={card.alt} className="h-full w-full object-cover object-top" />
                  <Label className="absolute bottom-2 left-2 text-[#c1f100]">{card.eyebrow}</Label>
                </div>
                <div className="px-6">
                  <h3 className="text-[22px] font-bold uppercase sm:text-[28px]">{card.title}</h3>
                  <p className="mt-1 text-[14px] text-[#4a4a4d]">{card.text}</p>
                </div>
                <Label className="hidden px-8 group-hover:text-[#0047ff] sm:block">{card.action} ↗</Label>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="klubbar" className="scroll-mt-28">
        <SectionBar index="04" title="För klubbar och lag" />
        <div className={`grid border-b md:grid-cols-[3fr_2fr] ${line}`}>
          <div className={`border-b p-8 sm:p-12 md:border-r md:border-b-0 ${line}`}>
            <h2 className="text-[34px] leading-none font-bold tracking-tight uppercase sm:text-[48px]">
              Egna kläder i klubbens färger
            </h2>
            <p className="mt-5 max-w-xl text-[16px] text-[#4a4a4d]">
              Vi tar fram trikåer, rashguards och shorts med er logga och era färger. Berätta vad ni behöver så skickar vi en offert.
            </p>
            <ol className={`mt-8 grid border sm:grid-cols-3 ${line}`}>
              {clubSteps.map(([step, title, text]) => (
                <li key={step} className={`border-b p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0 ${line}`}>
                  <Label className="text-[#8d8d8d]">{step}</Label>
                  <p className="mt-1 font-bold uppercase">{title}</p>
                  <p className="text-[14px] text-[#4a4a4d]">{text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col justify-end gap-4 bg-[#f4f4f4] p-8 sm:p-12">
            <Label className="text-[#707072]">Svar inom två arbetsdagar</Label>
            <a
              href="mailto:ops@minorda.com?subject=Offertförfrågan%20för%20klubb"
              className="flex items-center justify-between bg-[#0047ff] px-8 py-5 text-[15px] font-bold tracking-wide text-white uppercase hover:bg-[#0039cc]"
            >
              Begär offert <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

function LabbFooter() {
  return (
    <footer className={`border-t ${line}`}>
      <div className={`mx-auto grid max-w-[1440px] grid-cols-2 border-x md:grid-cols-4 ${line}`}>
        {footerColumns.map((column) => (
          <div key={column.title} className={`border-r border-b p-6 last:border-r-0 ${line}`}>
            <Label className="text-[#8d8d8d]">{column.title}</Label>
            <ul className="mt-4 space-y-2 text-[14px]">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#0047ff]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={`mx-auto flex max-w-[1440px] flex-col justify-between gap-2 border-x px-6 py-5 md:flex-row ${line}`}>
        <Label className="text-[#707072]">© 2026 Minorda</Label>
        <Label>Progress isn&apos;t linear. Rise is never flat.</Label>
      </div>
    </footer>
  );
}
