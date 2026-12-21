import type { Money } from "@/app/lib/catalog/product";

const DISPLAY_LOCALE = "sv-SE";

function fractionDigitsFor(amount: number): number {
  return Number.isInteger(amount) ? 0 : 2;
}

export function formatMoney(money: Money): string {
  const fallback = `${money.amount} ${money.currencyCode}`;
  if (!Number.isFinite(money.amount)) return fallback;

  const fractionDigits = fractionDigitsFor(money.amount);
  try {
    return new Intl.NumberFormat(DISPLAY_LOCALE, {
      style: "currency",
      currency: money.currencyCode,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(money.amount);
  } catch {
    return fallback;
  }
}
