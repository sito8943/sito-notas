import { beforeEach, describe, expect, it } from "vitest";

import { GuestStore } from "@/features/notes/services/GuestStore";

import { GuestCategoryClient } from "./GuestCategoryClient";

describe("GuestCategoryClient", () => {
  beforeEach(() => localStorage.clear());

  const setup = () => new GuestCategoryClient(new GuestStore(localStorage));

  it("creates tags with new ids and lists them by name", async () => {
    const tags = setup();
    const b = await tags.create({ name: "b", color: "#3B82F6" });
    const a = await tags.create({ name: "a" });

    expect(a).toBe(b + 1);
    expect(await tags.list()).toEqual([
      { id: a, name: "a" },
      { id: b, name: "b", color: "#3B82F6" },
    ]);
  });

  it("rejects a duplicate name with 409, ignoring case", async () => {
    const tags = setup();
    await tags.create({ name: "Work" });
    const other = await tags.create({ name: "Home" });

    await expect(tags.create({ name: "work" })).rejects.toMatchObject({
      status: 409,
    });
    await expect(
      tags.update({ id: other, name: "WORK" }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("renames and recolors a tag, and allows keeping its own name", async () => {
    const tags = setup();
    const id = await tags.create({ name: "Work", color: "#3B82F6" });

    await tags.update({ id, name: "Work", color: "#EF4444" });

    expect(await tags.list()).toEqual([{ id, name: "Work", color: "#EF4444" }]);
    await expect(tags.update({ id: 99, name: "x" })).rejects.toMatchObject({
      status: 404,
    });
  });
});
