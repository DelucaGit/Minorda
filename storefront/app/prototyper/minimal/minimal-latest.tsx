import Link from "next/link";
import { spotlightCards } from "@/app/lib/home-design";

export function MinimalLatest() {
  return (
    <section id="senaste" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">
            Det senaste inom Minorda
          </h2>
        </div>
        <div className="grid gap-x-5 gap-y-10 md:grid-cols-3">
          {spotlightCards.map((card) => (
            <Link key={card.href} href={card.href} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#f6f6f6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.alt}
                  className="h-full w-full object-cover object-top"
                />
                <span className="absolute bottom-4 left-4 text-[11px] font-semibold tracking-wider uppercase text-[#c1f100]">
                  {card.eyebrow}
                </span>
              </div>
              <h3 className="mt-4 text-[16px] font-semibold text-[#111111] underline-offset-4 group-hover:underline">
                {card.title}
              </h3>
              <p className="mt-1 text-[14px] text-[#6f6f6f]">{card.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
