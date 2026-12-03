import { heroImage } from "@/app/lib/home-design";

export function MinimalHero() {
  return (
    <section className="mx-auto max-w-[1280px] px-6 pt-6 pb-20 sm:px-10">
      <div className="grid items-center gap-10 md:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="relative h-[260px] overflow-hidden bg-[#f6f6f6] sm:h-[340px] lg:h-[400px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage.src} alt={heroImage.alt} className="h-full w-full object-cover" />
        </div>
        <div>
          <h1 className="text-[34px] leading-[1.05] font-semibold tracking-tight xl:text-[46px]">
            Progress isn&apos;t linear.
            <br />
            Rise is never flat.
          </h1>
          <p className="mt-5 max-w-sm text-[16px] text-[#6f6f6f]">
            Kläder för brottare och kampsportare. Enkla, slitstarka och gjorda för mattan.
          </p>
          <div className="mt-8">
            <a
              href="#kategorier"
              className="inline-flex bg-[#c1f100] px-7 py-3 text-[14px] font-semibold text-[#111111] hover:bg-[#b0dc00]"
            >
              Shoppa nu
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
