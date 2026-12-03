import { MinimalCategories } from "@/app/prototyper/minimal/minimal-categories";
import { MinimalClub } from "@/app/prototyper/minimal/minimal-club";
import { MinimalFooter } from "@/app/prototyper/minimal/minimal-footer";
import { MinimalHeader } from "@/app/prototyper/minimal/minimal-header";
import { MinimalHero } from "@/app/prototyper/minimal/minimal-hero";
import { MinimalLatest } from "@/app/prototyper/minimal/minimal-latest";
import { MinimalProducts } from "@/app/prototyper/minimal/minimal-products";
import { WithHomeProducts } from "@/app/prototyper/with-home-products";

export const metadata = { title: "Minorda – Prototyp D: Minimal" };

export default function MinimalPage() {
  return (
    <div className="bg-white font-sans text-[#111111]">
      <MinimalHeader />
      <main>
        <MinimalHero />
        <MinimalCategories />
        <WithHomeProducts render={(products) => <MinimalProducts products={products} />} />
        <MinimalLatest />
        <MinimalClub />
      </main>
      <MinimalFooter />
    </div>
  );
}
