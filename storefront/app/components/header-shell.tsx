"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";

const topThreshold = 8;
const hideAfter = 160;
const hideDistance = 120;
const showDistance = 10;

function useHeaderScroll() {
  const [state, setState] = useState({ atTop: true, hidden: false });

  useEffect(() => {
    let lastY = window.scrollY;
    let turnY = lastY;
    let scrollingDown = true;
    let hidden = false;

    function onScroll() {
      const y = window.scrollY;
      const movingDown = y > lastY;

      if (y !== lastY && movingDown !== scrollingDown) {
        turnY = lastY;
        scrollingDown = movingDown;
      }

      if (y < hideAfter) {
        hidden = false;
      } else if (scrollingDown && y - turnY > hideDistance) {
        hidden = true;
      } else if (!scrollingDown && turnY - y > showDistance) {
        hidden = false;
      }

      setState({ atTop: y < topThreshold, hidden });
      lastY = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return state;
}

export function HeaderShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SolidHeader>{children}</SolidHeader>}>
      <RouteAwareHeader>{children}</RouteAwareHeader>
    </Suspense>
  );
}

function RouteAwareHeader({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname !== "/") return <SolidHeader>{children}</SolidHeader>;
  return <FloatingHeader>{children}</FloatingHeader>;
}

function SolidHeader({ children }: { children: ReactNode }) {
  return <div className="sticky top-0 z-40 bg-white">{children}</div>;
}

function FloatingHeader({ children }: { children: ReactNode }) {
  const { atTop, hidden } = useHeaderScroll();
  const surface = atTop ? "bg-gradient-to-b from-black/35 to-transparent text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]" : "bg-white text-[#111111] shadow-sm";
  const position = hidden ? "-translate-y-full" : "translate-y-0";

  return (
    <div
      data-transparent={atTop ? "" : undefined}
      className={`group fixed inset-x-0 top-0 z-40 transition-[translate,background-color,color,box-shadow] duration-300 ${surface} ${position}`}
    >
      {children}
    </div>
  );
}
