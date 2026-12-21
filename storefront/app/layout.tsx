import type { Metadata } from "next";
import { Chivo, Space_Grotesk } from "next/font/google";

import { CartProvider } from "@/app/components/cart-provider";
import { catalog } from "@/app/lib/catalog";
import { cartModeFor } from "@/app/lib/cart/cart-store";
import { storeSource } from "@/app/lib/store-source";
import "./globals.css";

const chivo = Chivo({
  variable: "--font-chivo",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Minorda",
  description: "Progress isn't linear. Rise is never flat.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="sv"
      className={`${chivo.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white font-sans text-[#111111]">
        <CartProvider
          mode={cartModeFor(storeSource())}
          currencyCode={catalog().currencyCode}
        >
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
