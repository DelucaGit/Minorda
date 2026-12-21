import { describe, expect, it } from "vitest";

import {
  collectionHref,
  collectionMenu,
  footerColumns,
  headerNav,
  requireCollection,
  resolveCollection,
} from "@/app/lib/taxonomy";

describe("taxonomy", () => {
  it("aCategoryIsItsOwnOnlyMember", () => {
    expect(resolveCollection("brottarskor")).toEqual({
      handle: "brottarskor",
      title: "Brottarskor",
      kind: "category",
      memberHandles: ["brottarskor"],
    });
  });

  it("aDropIsItsOwnOnlyMember", () => {
    expect(resolveCollection("vanguard-series")).toEqual({
      handle: "vanguard-series",
      title: "Vanguard Series",
      kind: "drop",
      memberHandles: ["vanguard-series"],
    });
  });

  it("aGroupListsItsCategories", () => {
    const group = resolveCollection("traning");
    expect(group?.kind).toBe("group");
    expect(group?.title).toBe("Träning");
    expect(group?.memberHandles).toEqual(["rashguards", "traningstrojor", "brottarshorts", "trikaset"]);
  });

  it("theHerrGroupContainsEveryCategory", () => {
    const everyone = resolveCollection("herr");
    expect(everyone?.memberHandles).toHaveLength(12);
    expect(everyone?.memberHandles).toContain("tavlingstrikåer");
    expect(everyone?.memberHandles).not.toContain("vanguard-series");
  });

  it("anUnknownHandleResolvesToNull", () => {
    expect(resolveCollection("finns-inte")).toBeNull();
  });

  it("requireCollectionThrowsForAnUnknownHandle", () => {
    expect(() => requireCollection("finns-inte")).toThrow("finns-inte");
  });

  it("everyNavigationLinkPointsAtAKnownCollection", () => {
    const links = [
      ...collectionMenu.filter((link) => link.handle !== ""),
      ...footerColumns.flatMap((column) => column.links),
    ];
    for (const link of links) {
      expect(resolveCollection(link.handle)).not.toBeNull();
      expect(link.href).toBe(collectionHref(link.handle));
    }
  });

  it("headerNavShowsTheThreeGroupsAndThenAllCollections", () => {
    expect(headerNav.map((link) => link.href)).toEqual([
      "/collections/kamp-och-brottning",
      "/collections/traning",
      "/collections/utrustning",
      "/collections",
    ]);
  });
});
