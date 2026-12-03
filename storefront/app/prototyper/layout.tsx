import { Barlow_Condensed, JetBrains_Mono, Manrope } from "next/font/google";
import type { ReactNode } from "react";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export default function PrototypesLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${barlowCondensed.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      {children}
    </div>
  );
}
