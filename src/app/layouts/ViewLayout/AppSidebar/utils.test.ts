import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import { SIDEBAR_FOOTER_ITEMS, SIDEBAR_ITEMS } from "./constants";
import { toNavItems } from "./utils";

const t = ((key: string) => key) as TFunction;
const ids = (items: { id: string }[]) => items.map((item) => item.id);

describe("toNavItems", () => {
  it("shows shared notes and sign out to signed-in users", () => {
    expect(ids(toNavItems(SIDEBAR_ITEMS, t))).toContain("shared");
    const footer = ids(toNavItems(SIDEBAR_FOOTER_ITEMS, t));
    expect(footer).toContain("signOut");
    expect(footer).not.toContain("signIn");
  });

  it("hides shared notes and swaps sign out for sign in in guest mode", () => {
    expect(ids(toNavItems(SIDEBAR_ITEMS, t, 0, true))).not.toContain("shared");
    const footer = ids(toNavItems(SIDEBAR_FOOTER_ITEMS, t, 0, true));
    expect(footer).toContain("signIn");
    expect(footer).not.toContain("signOut");
  });
});
