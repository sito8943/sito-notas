import { describe, expect, it } from "vitest";

import {
  getNoteDetailKey,
  getNotesListKey,
  getTagsKey,
  getTrashKey,
} from "./constants";

describe("query keys", () => {
  it("do not mix guest and user caches", () => {
    expect(getNotesListKey("guest")).not.toEqual(getNotesListKey(1));
    expect(getTrashKey("guest")).not.toEqual(getTrashKey(1));
    expect(getTagsKey("guest")).not.toEqual(getTagsKey(1));
    expect(getNoteDetailKey("guest", 1)).not.toEqual(getNoteDetailKey(1, 1));
  });

  it("keep every key under its feature prefix", () => {
    expect(getNotesListKey("guest").slice(0, 2)).toEqual(["notes", "list"]);
    expect(getTagsKey(3)[0]).toBe("tags");
  });
});
