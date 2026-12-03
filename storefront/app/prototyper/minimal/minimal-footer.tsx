import Link from "next/link";
import { footerColumns } from "@/app/lib/catalog-nav";

export function MinimalFooter() {
  return (
    <footer className="border-t border-[#ececec]">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="grid grid-cols-2 gap-8 py-14 md:grid-cols-[2fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-1">
            <p className="text-[15px] font-semibold tracking-[0.3em] text-[#111111] uppercase">
              Minorda
            </p>
            <p className="mt-3 text-[14px] text-[#6f6f6f]">
              Progress isn&apos;t linear. Rise is never flat.
            </p>
          </div>
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-3 text-[13px] font-semibold text-[#111111]">
                {column.title}
              </h2>
              <ul className="space-y-2 text-[14px] text-[#6f6f6f]">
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
        <div className="border-t border-[#ececec] py-6 text-[13px] text-[#6f6f6f]">
          © 2026 Minorda. Alla rättigheter förbehållna.
        </div>
      </div>
    </footer>
  );
}
