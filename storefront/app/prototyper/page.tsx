import Link from "next/link";

export const metadata = { title: "Minorda – Prototyper" };

const prototypes = [
  {
    href: "/",
    code: "Original",
    name: "Nuvarande",
    text: "Den version vi har byggt hittills. Ren och lugn, med en mörk ruta för klubbar längst ner.",
  },
  {
    href: "/prototyper/arena",
    code: "A",
    name: "Arena",
    text: "Sportig och kraftfull. Smal kursiv rubrikstil, raka hörn, numrerade sektioner och en limegrön ruta för klubbar.",
  },
  {
    href: "/prototyper/studio",
    code: "B",
    name: "Studio",
    text: "Mjuk och lugn. Varm off-white bakgrund, rundade kort och runda kategoribilder.",
  },
  {
    href: "/prototyper/labb",
    code: "C",
    name: "Labb",
    text: "Teknisk och exakt. Synliga rutnät, tekniska etiketter och blå knappar som test.",
  },
  {
    href: "/prototyper/minimal",
    code: "D",
    name: "Minimal",
    text: "Enkel och ren. Mycket luft, tunna linjer och lime bara på knapparna.",
  },
];

export default function PrototypesIndex() {
  return (
    <main className="mx-auto max-w-[1100px] px-6 py-16">
      <p className="font-display text-[12px] font-bold tracking-widest text-[#707072] uppercase">
        Minorda · Startsidan
      </p>
      <h1 className="font-display mt-2 text-[44px] leading-none font-bold tracking-tight uppercase">
        Fem prototyper
      </h1>
      <p className="mt-4 max-w-xl text-[16px] text-[#4a4a4d]">
        Alla fem har samma innehåll och samma ordning. Det som skiljer dem åt är utseendet.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {prototypes.map((prototype) => (
          <li key={prototype.href}>
            <Link
              href={prototype.href}
              className="block h-full rounded-xl border border-[#e5e5e5] p-6 hover:border-[#111111]"
            >
              <span className="font-display rounded-full bg-[#c1f100] px-3 py-1 text-[12px] font-bold uppercase">
                {prototype.code}
              </span>
              <h2 className="font-display mt-4 text-[26px] font-bold uppercase">{prototype.name}</h2>
              <p className="mt-2 text-[15px] text-[#4a4a4d]">{prototype.text}</p>
              <p className="mt-4 text-[14px] font-semibold underline underline-offset-4">Öppna →</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
