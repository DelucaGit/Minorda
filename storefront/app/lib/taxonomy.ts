export type CollectionKind = "group" | "category" | "drop";

export type ResolvedCollection = {
  handle: string;
  title: string;
  kind: CollectionKind;
  memberHandles: string[];
};

export type NavLink = { handle: string; href: string; label: string };

export type FooterColumn = { title: string; links: NavLink[] };

type CategoryEntry = { kind: "category"; handle: string; title: string };
type DropEntry = { kind: "drop"; handle: string; title: string };
type GroupEntry = {
  kind: "group";
  handle: string;
  title: string;
  members: string[] | "every-category";
};
type CollectionEntry = CategoryEntry | DropEntry | GroupEntry;

const collectionTable: CollectionEntry[] = [
  { kind: "group", handle: "herr", title: "Herr", members: "every-category" },
  {
    kind: "group",
    handle: "kamp-och-brottning",
    title: "Kamp och brottning",
    members: ["tavlingstrikåer", "brottarshorts", "brottarskor", "mattskor", "greppstrumpor"],
  },
  {
    kind: "group",
    handle: "traning",
    title: "Träning",
    members: ["rashguards", "traningstrojor", "brottarshorts", "trikaset"],
  },
  {
    kind: "group",
    handle: "utrustning",
    title: "Utrustning och tillbehör",
    members: ["vaskor", "knaskydd", "handdukar", "ledstod", "greppstrumpor"],
  },
  { kind: "category", handle: "brottarskor", title: "Brottarskor" },
  { kind: "category", handle: "mattskor", title: "Mattskor" },
  { kind: "category", handle: "tavlingstrikåer", title: "Tävlingstrikåer" },
  { kind: "category", handle: "greppstrumpor", title: "Greppstrumpor" },
  { kind: "category", handle: "rashguards", title: "Rashguards" },
  { kind: "category", handle: "brottarshorts", title: "Brottarshorts" },
  { kind: "category", handle: "traningstrojor", title: "Träningströjor" },
  { kind: "category", handle: "trikaset", title: "Trikåset" },
  { kind: "category", handle: "vaskor", title: "Väskor" },
  { kind: "category", handle: "knaskydd", title: "Knäskydd" },
  { kind: "category", handle: "handdukar", title: "Handdukar" },
  { kind: "category", handle: "ledstod", title: "Ledstöd" },
  { kind: "drop", handle: "apex-combat-drop-04", title: "Apex Combat Drop 04" },
  { kind: "drop", handle: "vanguard-series", title: "Vanguard Series" },
  { kind: "drop", handle: "svart-kapsel", title: "Svart kapsel" },
  { kind: "drop", handle: "electric-volt", title: "Electric Volt" },
];

const ALL_COLLECTIONS_HREF = "/collections";

const headerGroupHandles = ["kamp-och-brottning", "traning", "utrustning"];

const footerCategoryColumns = [
  { title: "Skor och tävling", handles: ["brottarskor", "mattskor", "tavlingstrikåer", "greppstrumpor"] },
  { title: "Kläder", handles: ["rashguards", "brottarshorts", "traningstrojor", "trikaset"] },
  { title: "Tillbehör", handles: ["vaskor", "knaskydd", "handdukar", "ledstod"] },
];

const DROPS_COLUMN_TITLE = "Kollektioner";

function entryFor(handle: string): CollectionEntry | undefined {
  return collectionTable.find((entry) => entry.handle === handle);
}

function entriesOfKind<Kind extends CollectionKind>(kind: Kind) {
  return collectionTable.filter(
    (entry): entry is Extract<CollectionEntry, { kind: Kind }> => entry.kind === kind,
  );
}

function memberHandlesOf(entry: CollectionEntry): string[] {
  if (entry.kind !== "group") return [entry.handle];
  if (entry.members === "every-category") {
    return entriesOfKind("category").map((category) => category.handle);
  }
  return entry.members;
}

export function collectionHref(handle: string): string {
  return `${ALL_COLLECTIONS_HREF}/${handle}`;
}

export function resolveCollection(handle: string): ResolvedCollection | null {
  const entry = entryFor(handle);
  if (!entry) return null;
  return {
    handle: entry.handle,
    title: entry.title,
    kind: entry.kind,
    memberHandles: memberHandlesOf(entry),
  };
}

export function requireCollection(handle: string): ResolvedCollection {
  const collection = resolveCollection(handle);
  if (!collection) throw new Error(`Unknown collection handle: ${handle}`);
  return collection;
}

function navLinkFor(handle: string): NavLink {
  const { title } = requireCollection(handle);
  return { handle, href: collectionHref(handle), label: title };
}

export const dropCollections: { handle: string; title: string }[] = entriesOfKind("drop").map(
  ({ handle, title }) => ({ handle, title }),
);

const headerGroupLinks = headerGroupHandles.map(navLinkFor);
const dropLinks = dropCollections.map((drop) => navLinkFor(drop.handle));

export const headerNav: { href: string; label: string }[] = [
  ...headerGroupLinks,
  { href: ALL_COLLECTIONS_HREF, label: "Kollektioner" },
];

export const collectionMenu: NavLink[] = [
  { handle: "", href: ALL_COLLECTIONS_HREF, label: "Alla" },
  ...headerGroupLinks,
  ...dropLinks,
];

export const footerColumns: FooterColumn[] = [
  ...footerCategoryColumns.map((column) => ({
    title: column.title,
    links: column.handles.map(navLinkFor),
  })),
  { title: DROPS_COLUMN_TITLE, links: dropLinks },
];
