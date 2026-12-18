import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  GUEST_DATA_STORAGE_KEY,
  GuestStore,
} from "@/features/notes/services/GuestStore";
import type { GuestData } from "@/features/notes/services/GuestStore";
import type { CategoryClientContract } from "@/features/notes/services/CategoryApiClient";
import type { NoteClientContract } from "@/features/notes/services/NoteApiClient";

import { migrateGuestData } from "./migrateGuestData";

const memoryStorage = () => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
};

const note = (id: number, extra: Partial<GuestData["notes"][number]> = {}) => ({
  id,
  title: `Note ${id}`,
  content: `Body ${id}`,
  categoryIds: [] as number[],
  favorite: false,
  createdAt: id,
  updatedAt: id,
  ...extra,
});

const setup = (
  data: Partial<GuestData>,
  accountTags = [] as { id: number; name: string }[],
) => {
  const storage = memoryStorage();
  const store = new GuestStore(storage);
  store.update(() => ({
    data: {
      notes: [],
      categories: [],
      nextNoteId: 100,
      nextCategoryId: 100,
      ...data,
    },
    result: undefined,
  }));
  let nextTag = 500;
  let nextNote = 900;
  const tagMocks = {
    list: vi.fn(() => Promise.resolve(accountTags)),
    create: vi.fn((_input: { name: string; color?: string }) =>
      Promise.resolve(nextTag++),
    ),
  };
  const noteMocks = {
    create: vi.fn((_input: { title: string }) => Promise.resolve(nextNote++)),
    setFavorite: vi.fn(() => Promise.resolve(1)),
    remove: vi.fn(() => Promise.resolve(1)),
  };
  return {
    storage,
    store,
    tags: tagMocks as unknown as CategoryClientContract,
    notes: noteMocks as unknown as NoteClientContract,
    tagMocks,
    noteMocks,
  };
};

describe("migrateGuestData", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("merges tags by name (trimmed, case-insensitive) and maps ids", async () => {
    const { store, tags, notes, tagMocks, noteMocks } = setup(
      {
        categories: [
          { id: 1, name: " work ", color: "#111111" },
          { id: 2, name: "Home", color: "#222222" },
        ],
        notes: [note(10, { categoryIds: [1, 2] })],
      },
      [{ id: 7, name: "Work" }],
    );
    await migrateGuestData({ store, tags, notes });
    expect(tagMocks.create).toHaveBeenCalledTimes(1);
    expect(tagMocks.create).toHaveBeenCalledWith({
      name: "Home",
      color: "#222222",
    });
    expect(noteMocks.create).toHaveBeenCalledWith({
      title: "Note 10",
      content: "Body 10",
      tagIds: [7, 500],
    });
  });

  it("keeps favorite and trash, and clears storage when all moved", async () => {
    const { storage, store, tags, notes, noteMocks } = setup({
      notes: [note(1, { favorite: true }), note(2, { deletedAt: 5 })],
    });
    const result = await migrateGuestData({ store, tags, notes });
    expect(result).toMatchObject({ movedNotes: 2, failed: 0 });
    expect(noteMocks.setFavorite).toHaveBeenCalledTimes(1);
    expect(noteMocks.remove).toHaveBeenCalledTimes(1);
    expect(storage.getItem(GUEST_DATA_STORAGE_KEY)).toBeNull();
  });

  it("creates the top note last so it stays on top", async () => {
    const { store, tags, notes, noteMocks } = setup({
      notes: [note(1, { position: 0 }), note(2, { position: 1 })],
    });
    await migrateGuestData({ store, tags, notes });
    const titles = noteMocks.create.mock.calls.map(
      ([input]) => (input as { title: string }).title,
    );
    expect(titles).toEqual(["Note 2", "Note 1"]);
  });

  it("keeps failed notes, removes moved ones, and retry does not duplicate", async () => {
    const { storage, store, tags, notes, noteMocks } = setup({
      categories: [{ id: 1, name: "Work" }],
      notes: [note(1, { categoryIds: [1] }), note(2), note(3)],
    });
    noteMocks.create.mockImplementation((input: { title: string }) =>
      input.title === "Note 2"
        ? Promise.reject(new Error("boom"))
        : Promise.resolve(Math.floor(Math.random() * 1000)),
    );
    const first = await migrateGuestData({ store, tags, notes });
    expect(first).toMatchObject({
      movedNotes: 2,
      failed: 1,
      remainingNotes: 1,
      remainingTags: 0,
    });
    const left = store.read();
    expect(left.notes.map((n) => n.id)).toEqual([2]);

    noteMocks.create.mockClear();
    noteMocks.create.mockResolvedValue(1);
    const second = await migrateGuestData({ store, tags, notes });
    expect(noteMocks.create).toHaveBeenCalledTimes(1);
    expect(second).toMatchObject({ failed: 0, remainingNotes: 0 });
    expect(storage.getItem(GUEST_DATA_STORAGE_KEY)).toBeNull();
  });

  it("keeps a failed tag and the notes that use it", async () => {
    const { store, tags, notes, tagMocks } = setup({
      categories: [
        { id: 1, name: "Bad" },
        { id: 2, name: "Good" },
      ],
      notes: [note(1, { categoryIds: [1] }), note(2, { categoryIds: [2] })],
    });
    tagMocks.create.mockImplementation(({ name }: { name: string }) =>
      name === "Bad" ? Promise.reject(new Error("409")) : Promise.resolve(9),
    );
    const result = await migrateGuestData({ store, tags, notes });
    expect(result).toMatchObject({
      movedNotes: 1,
      remainingNotes: 1,
      remainingTags: 1,
    });
    const left = store.read();
    expect(left.categories.map((t) => t.name)).toEqual(["Bad"]);
    expect(left.notes.map((n) => n.id)).toEqual([1]);
  });

  it("reports progress", async () => {
    const { store, tags, notes } = setup({
      categories: [{ id: 1, name: "A" }],
      notes: [note(1), note(2)],
    });
    const onProgress = vi.fn();
    await migrateGuestData({ store, tags, notes, onProgress });
    expect(onProgress).toHaveBeenLastCalledWith({ done: 3, total: 3 });
  });
});
