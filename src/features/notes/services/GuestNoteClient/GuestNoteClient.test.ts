import { beforeEach, describe, expect, it } from "vitest";

import { DAY_MS, TRASH_RETENTION_DAYS } from "@/features/notes/constants";
import { GuestCategoryClient } from "@/features/notes/services/GuestCategoryClient";
import { GuestStore } from "@/features/notes/services/GuestStore";

import { GuestNoteClient } from "./GuestNoteClient";

const setup = (start = 1_000_000) => {
  const clock = { now: start };
  const store = new GuestStore(localStorage);
  return {
    clock,
    store,
    notes: new GuestNoteClient(store, () => clock.now),
    tags: new GuestCategoryClient(store),
  };
};

describe("GuestNoteClient", () => {
  beforeEach(() => localStorage.clear());

  it("creates notes with new ids and lists the newest update first", async () => {
    const { clock, notes } = setup();
    const first = await notes.create({ title: "A", content: "a" });
    clock.now += 10;
    const second = await notes.create({ title: "B", content: "b" });

    expect(second).toBe(first + 1);
    const list = await notes.list();
    expect(list.map((note) => note.title)).toEqual(["B", "A"]);
    expect(list[0]).toMatchObject({
      favorite: false,
      categories: [],
      createdAt: 1_000_010,
    });
  });

  it("updates title and content and bumps updatedAt, keeping tags", async () => {
    const { clock, notes, tags } = setup();
    const tag = await tags.create({ name: "Work", color: "#3B82F6" });
    const id = await notes.create({ title: "A", content: "a", tagIds: [tag] });
    clock.now += 50;

    await notes.update({ id, title: "A2", content: "a2" });

    expect(await notes.getById(id)).toMatchObject({
      title: "A2",
      content: "a2",
      updatedAt: 1_000_050,
      categories: [{ id: tag, name: "Work", color: "#3B82F6" }],
    });
  });

  it("rejects with 404 for an unknown note", async () => {
    const { notes } = setup();
    await expect(notes.getById(99)).rejects.toMatchObject({ status: 404 });
    await expect(
      notes.update({ id: 99, title: "", content: "" }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("sets favorite and tags", async () => {
    const { notes, tags } = setup();
    const a = await tags.create({ name: "A" });
    const b = await tags.create({ name: "B" });
    const id = await notes.create({ title: "x", content: "" });

    await notes.setFavorite({ id, favorite: true });
    await notes.setTags({ id, tagIds: [b, a, b] });

    const note = await notes.getById(id);
    expect(note.favorite).toBe(true);
    expect(note.categories.map((tag) => tag.name)).toEqual(["B", "A"]);
  });

  it("puts reordered notes first by position", async () => {
    const { clock, notes } = setup();
    const a = await notes.create({ title: "A", content: "" });
    clock.now += 1;
    const b = await notes.create({ title: "B", content: "" });
    clock.now += 1;
    const c = await notes.create({ title: "C", content: "" });

    expect(await notes.reorder([a, c, b])).toBe(3);

    expect((await notes.list()).map((note) => note.id)).toEqual([a, c, b]);
  });

  it("moves notes to the trash, restores them and deletes them for good", async () => {
    const { clock, notes } = setup();
    const a = await notes.create({ title: "A", content: "" });
    const b = await notes.create({ title: "B", content: "" });

    expect(await notes.remove([a, b, 99])).toBe(2);
    expect(await notes.list()).toEqual([]);
    clock.now += 5;
    expect(
      (await notes.listTrash()).map((note) => note.id).sort((x, y) => x - y),
    ).toEqual([a, b]);

    expect(await notes.restore([a])).toBe(1);
    expect((await notes.list()).map((note) => note.id)).toEqual([a]);
    expect((await notes.list())[0]?.deletedAt).toBeUndefined();

    // active notes are ignored by removePermanently
    expect(await notes.removePermanently([a, b])).toBe(1);
    expect(await notes.listTrash()).toEqual([]);
    expect((await notes.list()).map((note) => note.id)).toEqual([a]);
  });

  it("lists the trash with the latest deleted first", async () => {
    const { clock, notes } = setup();
    const a = await notes.create({ title: "A", content: "" });
    const b = await notes.create({ title: "B", content: "" });
    await notes.remove([a]);
    clock.now += 100;
    await notes.remove([b]);

    expect((await notes.listTrash()).map((note) => note.id)).toEqual([b, a]);
  });

  it("purges notes trashed longer than the retention when listing the trash", async () => {
    const { clock, notes } = setup();
    const old = await notes.create({ title: "old", content: "" });
    await notes.remove([old]);
    clock.now += (TRASH_RETENTION_DAYS - 1) * DAY_MS;
    const recent = await notes.create({ title: "recent", content: "" });
    await notes.remove([recent]);
    clock.now += 2 * DAY_MS;

    expect((await notes.listTrash()).map((note) => note.id)).toEqual([recent]);
    await expect(notes.getById(old)).rejects.toMatchObject({ status: 404 });
  });

  it("shows tag renames on notes and drops deleted tags from them", async () => {
    const { notes, tags } = setup();
    const keep = await tags.create({ name: "Keep" });
    const drop = await tags.create({ name: "Drop" });
    const id = await notes.create({
      title: "x",
      content: "",
      tagIds: [keep, drop],
    });

    await tags.update({ id: keep, name: "Kept", color: "#22C55E" });
    expect(await tags.removePermanently([drop])).toBe(1);

    expect((await notes.getById(id)).categories).toEqual([
      { id: keep, name: "Kept", color: "#22C55E" },
    ]);
  });
});
