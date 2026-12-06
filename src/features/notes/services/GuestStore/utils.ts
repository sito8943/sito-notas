import type { Note, NoteCategory } from "@/features/notes/models";
import { toNoteCategories } from "@/features/notes/services/NoteApiClient/utils";

import type { GuestData, StoredNote } from "./types";

export const emptyGuestData = (): GuestData => ({
  notes: [],
  categories: [],
  nextNoteId: 1,
  nextCategoryId: 1,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * @param value - one stored note
 * @returns the note, or undefined when it has no numeric id
 */
export const parseStoredNote = (value: unknown): StoredNote | undefined => {
  if (!isRecord(value) || typeof value.id !== "number") return undefined;
  const createdAt = typeof value.createdAt === "number" ? value.createdAt : 0;
  const updatedAt =
    typeof value.updatedAt === "number" ? value.updatedAt : createdAt;
  return {
    id: value.id,
    title: typeof value.title === "string" ? value.title : "",
    content: typeof value.content === "string" ? value.content : "",
    categoryIds: Array.isArray(value.categoryIds)
      ? value.categoryIds.filter((id): id is number => typeof id === "number")
      : [],
    favorite: value.favorite === true,
    createdAt,
    updatedAt,
    ...(typeof value.deletedAt === "number"
      ? { deletedAt: value.deletedAt }
      : {}),
    ...(typeof value.position === "number" ? { position: value.position } : {}),
  };
};

/**
 * @param raw - stored JSON, or null when nothing is stored
 * @returns validated guest data; empty when missing or unreadable
 */
export const parseGuestData = (raw: string | null): GuestData => {
  if (!raw) return emptyGuestData();
  try {
    const stored: unknown = JSON.parse(raw);
    if (!isRecord(stored)) return emptyGuestData();
    const notes = Array.isArray(stored.notes)
      ? stored.notes.flatMap((item) => {
          const note = parseStoredNote(item);
          return note ? [note] : [];
        })
      : [];
    const categories = toNoteCategories(stored.categories);
    const maxNote = Math.max(0, ...notes.map((note) => note.id));
    const maxCategory = Math.max(0, ...categories.map((tag) => tag.id));
    return {
      notes,
      categories,
      nextNoteId:
        typeof stored.nextNoteId === "number" && stored.nextNoteId > maxNote
          ? stored.nextNoteId
          : maxNote + 1,
      nextCategoryId:
        typeof stored.nextCategoryId === "number" &&
        stored.nextCategoryId > maxCategory
          ? stored.nextCategoryId
          : maxCategory + 1,
    };
  } catch {
    return emptyGuestData();
  }
};

/**
 * @param stored - note as saved
 * @param categories - every tag; ids that no longer exist are dropped
 * @returns the note the UI uses, with its tags resolved
 */
export const toGuestNote = (
  stored: StoredNote,
  categories: NoteCategory[],
): Note => {
  const { categoryIds, ...rest } = stored;
  return {
    ...rest,
    categories: categoryIds.flatMap((id) => {
      const tag = categories.find((item) => item.id === id);
      return tag ? [tag] : [];
    }),
  };
};
