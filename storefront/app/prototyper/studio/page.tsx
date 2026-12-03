import Link from "next/link";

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
  storyImage,
} from "@/app/lib/home-design";
import { WithHomeProducts } from "@/app/prototyper/with-home-products";

export const metadata = { title: "Minorda – Prototyp B: Studio" };

export default function StudioPage() {
  return (
    <div className="font-studio min-h-screen bg-[#f5f3ee] text-[#111111]">
      <StudioHeader />
      <WithHomeProducts render={(products) => <StudioHome products={products} />} />
      <StudioFooter />
    </div>
  );
}

function SectionTitle({ title, text, link }: { title: string; text?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-[30px] font-bold tracking-tight sm:text-[38px]">{title}</h2>
        {text ? <p className="mt-1 text-[16px] text-[#6b6a66]">{text}</p> : null}
      </div>
      {link ? (
        <Link
          href={link.href}
          className="rounded-full border border-[#d9d6ce] bg-white px-5 py-2.5 text-[14px] font-semibold hover:border-[#111111]"
        >
          {link.label}
        </Link>
      ) : null}
    </div>
  );
}

function StudioHeader() {
  return (
    <header className="sticky top-0 z-40 bg-[#f5f3ee]/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 px-6 pt-5">
        <form action="/search" className="hidden sm:block">
          <label className="flex w-fit items-center rounded-full bg-white px-4 py-2">
            <IconSearch className="mr-2 h-5 w-5 text-[#6b6a66]" />
            <input
              name="q"
              type="search"
              placeholder="Sök"
              className="w-32 bg-transparent text-[14px] outline-none placeholder:text-[#6b6a66]"
            />
          </label>
        </form>
        <Link href="/prototyper/studio" className="col-start-2 flex flex-col items-center gap-1" aria-label="Minorda hem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brandLogo.src} alt="" className="h-8 w-auto" />
          <span className="text-[15px] font-extrabold tracking-[0.35em] uppercase">Minorda</span>
        </Link>
        <div className="col-start-3 flex items-center justify-end gap-1">
          <HeaderTools />
          <span className="p-2" aria-hidden="true">
            <IconPerson className="h-6 w-6" />
          </span>
        </div>
      </div>
      <nav className="mx-auto hidden w-fit items-center gap-1 py-4 lg:flex">
        {shopNav.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-full px-4 py-2 text-[14px] font-semibold whitespace-nowrap hover:bg-white"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function StudioHome({ products }: { products: CatalogProduct[] }) {
  return (
    <main>
      <section className="mx-auto max-w-[1440px] px-6 pt-4 pb-16">
        <div className="grid items-center gap-8 rounded-[2rem] bg-white p-4 md:grid-cols-[3fr_2fr] lg:gap-14">
          <div className="relative h-[280px] overflow-hidden rounded-[1.5rem] sm:h-[340px] lg:h-[400px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImage.src} alt={heroImage.alt} className="h-full w-full object-cover" />
            <span className="absolute bottom-5 left-5 rounded-full bg-black/35 px-3 py-1.5 text-[12px] font-semibold text-[#c1f100] backdrop-blur">
              Ny kollektion
            </span>
          </div>
          <div className="px-4 pb-8 md:px-0 md:pr-10 md:pb-0">
            <h1 className="text-[38px] leading-[1.05] font-bold tracking-tight xl:text-[54px]">
              Progress isn&apos;t linear. Rise is never flat.
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-[#6b6a66]">
              Kläder för brottare och kampsportare. Gjorda för att hålla, pass efter pass.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#kategorier"
                className="rounded-full bg-[#c1f100] px-8 py-4 text-[15px] font-bold hover:bg-[#b0dc00]"
              >
                Shoppa nu
              </a>
              <a href="#klubbar" className="text-[15px] font-semibold underline underline-offset-4">
                För klubbar
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="kategorier" className="mx-auto max-w-[1440px] scroll-mt-32 px-6 py-12">
        <SectionTitle title="Handla efter kategori" text="Hitta rätt utrustning för mattan och gymmet." />
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {categoryTiles.map((tile) => (
            <Link key={tile.label} href={tile.href} className="group flex flex-col items-center text-center">
              <div className="aspect-square w-full max-w-[260px] overflow-hidden rounded-full bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt={tile.label}
                  className="h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 max-w-[220px] text-[16px] font-semibold group-hover:underline">{tile.label}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="produkter" className="mx-auto max-w-[1440px] scroll-mt-32 px-6 py-12">
        <SectionTitle
          title="Populärt just nu"
          link={{ href: "/collections", label: `Visa alla ${products.length}` }}
        />
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <article key={product.id} className="relative rounded-[1.5rem] bg-white p-3">
              <FavoriteButton handle={product.handle} className="absolute top-6 right-6 z-10" />
              <Link href={`/products/${product.handle}`} className="group block">
                <div className="aspect-square overflow-hidden rounded-[1.1rem] bg-[#efece5]">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.imageUrl} alt={product.imageAlt} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="px-2 pt-4 pb-2">
                  <h3 className="text-[16px] leading-snug font-semibold group-hover:underline">{product.title}</h3>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-[15px] font-bold">{product.price}</p>
                    <span className="rounded-full bg-[#f5f3ee] px-3 py-1.5 text-[12px] font-semibold group-hover:bg-[#c1f100]">
                      Välj storlek
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="senaste" className="mx-auto max-w-[1440px] scroll-mt-32 px-6 py-12">
        <SectionTitle title="Det senaste inom Minorda" />
        <div className="grid gap-5 md:grid-cols-3">
          {spotlightCards.map((card) => (
            <Link key={card.title} href={card.href} className="group block rounded-[1.5rem] bg-white p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.1rem]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.image} alt={card.alt} className="h-full w-full object-cover object-top" />
                <span className="absolute top-4 left-4 rounded-full bg-black/35 px-3 py-1.5 text-[12px] font-semibold text-[#c1f100] backdrop-blur">
                  {card.eyebrow}
                </span>
              </div>
              <div className="px-2 pt-5 pb-3">
                <h3 className="text-[20px] font-bold">{card.title}</h3>
                <p className="mt-1 text-[15px] text-[#6b6a66]">{card.text}</p>
                <p className="mt-4 text-[14px] font-semibold underline underline-offset-4">{card.action}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="klubbar" className="mx-auto max-w-[1440px] scroll-mt-32 px-6 pt-12 pb-20">
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-white md:grid-cols-2">
          <div className="space-y-5 p-8 sm:p-14">
            <span className="inline-block rounded-full bg-[#f5f3ee] px-3 py-1.5 text-[12px] font-semibold">
              För klubbar och lag
            </span>
            <h2 className="text-[34px] leading-tight font-bold tracking-tight sm:text-[44px]">
              Egna kläder i klubbens färger
            </h2>
            <p className="max-w-lg text-[16px] leading-relaxed text-[#6b6a66]">
              Vi tar fram trikåer, rashguards och shorts med er logga och era färger. Berätta vad ni behöver så skickar vi en offert.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="mailto:ops@minorda.com?subject=Offertförfrågan%20för%20klubb"
                className="rounded-full bg-[#c1f100] px-8 py-4 text-[15px] font-bold hover:bg-[#b0dc00]"
              >
                Begär offert
              </a>
              <p className="text-[14px] text-[#6b6a66]">Svar inom två arbetsdagar</p>
            </div>
          </div>
          <div className="h-full min-h-[300px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={storyImage} alt="Brottare på mattan" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </main>
  );
}

function StudioFooter() {
  return (
    <footer className="border-t border-[#e3e0d8]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-14 md:grid-cols-[2fr_repeat(4,1fr)]">
        <div className="space-y-3">
          <p className="text-[15px] font-extrabold tracking-[0.35em] uppercase">Minorda</p>
          <p className="max-w-xs text-[14px] text-[#6b6a66]">Progress isn&apos;t linear. Rise is never flat.</p>
        </div>
        {footerColumns.map((column) => (
          <div key={column.title}>
            <h2 className="mb-3 text-[14px] font-bold">{column.title}</h2>
            <ul className="space-y-2 text-[14px] text-[#6b6a66]">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#111111]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mx-auto max-w-[1440px] px-6 pb-8 text-[13px] text-[#8a8983]">
        © 2026 Minorda. Alla rättigheter förbehållna.
      </p>
    </footer>
  );
}
