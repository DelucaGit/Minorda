"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <p className="font-display text-[12px] font-bold tracking-widest text-[#0047ff] uppercase">
        Minorda
      </p>
      <h1 className="font-display mt-2 text-4xl font-bold uppercase">
        Något gick fel
      </h1>
      <p className="mt-3 text-[#707072]">
        Sidan gick inte att visa just nu. Försök igen, eller gå tillbaka till startsidan.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={retry}
          className="font-display rounded-full bg-[#111111] px-6 py-3 text-[14px] font-bold text-white uppercase hover:bg-[#0047ff]"
        >
          Försök igen
        </button>
        <Link
          href="/"
          className="font-display rounded-full border border-[#111111] px-6 py-3 text-[14px] font-bold uppercase hover:border-[#0047ff] hover:text-[#0047ff]"
        >
          Till startsidan
        </Link>
      </div>
    </main>
  );
}
