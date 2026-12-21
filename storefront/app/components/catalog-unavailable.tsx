export const CATALOG_UNAVAILABLE_MESSAGE =
  "Vi kan inte visa produkterna just nu. Försök igen om en liten stund.";

export function CatalogUnavailable({ className = "" }: { className?: string }) {
  return (
    <p role="status" className={className}>
      {CATALOG_UNAVAILABLE_MESSAGE}
    </p>
  );
}
