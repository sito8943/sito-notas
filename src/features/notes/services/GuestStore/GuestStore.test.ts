import { describe, expect, it } from "vitest";

import { GUEST_DATA_STORAGE_KEY } from "./constants";
import { GuestStore } from "./GuestStore";
import type { GuestStorage } from "./types";

const memoryStorage = (initial?: string): GuestStorage => {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(GUEST_DATA_STORAGE_KEY, initial);
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
};

describe("GuestStore", () => {
  it("starts empty when nothing is stored", () => {
    expect(new GuestStore(memoryStorage()).read()).toEqual({
      notes: [],
      categories: [],
      nextNoteId: 1,
      nextCategoryId: 1,
    });
  });

  it("starts empty when the stored JSON is broken", () => {
    expect(new GuestStore(memoryStorage("{not json")).read().notes).toEqual([]);
  });

  it("drops invalid rows and keeps the next ids above every id", () => {
    const note = {
      id: 9,
      title: "t",
      content: "c",
      categoryIds: [3],
      favorite: true,
      createdAt: 1,
      updatedAt: 2,
    };
    const stored = JSON.stringify({
      notes: [{ id: "bad" }, note],
      categories: [{ id: 3, name: "Work" }, { name: "no id" }],
      nextNoteId: 2,
    });
    const data = new GuestStore(memoryStorage(stored)).read();
    expect(data.notes).toEqual([note]);
    expect(data.categories).toEqual([{ id: 3, name: "Work" }]);
    expect(data.nextNoteId).toBe(10);
    expect(data.nextCategoryId).toBe(4);
  });

  it("saves changes", () => {
    const storage = memoryStorage();
    const store = new GuestStore(storage);
    const result = store.update((data) => ({
      data: { ...data, nextNoteId: 5 },
      result: "ok",
    }));
    expect(result).toBe("ok");
    expect(new GuestStore(storage).read().nextNoteId).toBe(5);
  });

  it("clears everything", () => {
    const storage = memoryStorage("{}");
    new GuestStore(storage).clear();
    expect(storage.getItem(GUEST_DATA_STORAGE_KEY)).toBeNull();
  });
});
