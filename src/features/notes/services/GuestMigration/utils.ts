import type { NoteCategory } from "@/features/notes/models";
import type {
  GuestData,
  StoredNote,
} from "@/features/notes/services/GuestStore";
import { toGuestNote } from "@/features/notes/services/GuestStore";
import { sortByPosition } from "@/features/notes/services/NoteApiClient/utils";

/**
 * @param name - tag name
 * @returns the name as compared when merging tags (trimmed, case-insensitive)
 */
export const normalizeTagName = (name: string): string =>
  name.trim().toLowerCase();

/**
 * Orders the notes so that creating them one by one keeps the guest list
 * order in the account (the list shows the newest update first, so the note
 * that was on top is created last). Trashed notes go first.
 * @param data - guest data
 * @returns notes in the order they should be created
 */
export const getCreationOrder = (data: GuestData): StoredNote[] => {
  const byId = new Map(data.notes.map((note) => [note.id, note]));
  const sorted = (notes: StoredNote[]) =>
    sortByPosition(notes.map((note) => toGuestNote(note, data.categories)))
      .flatMap((note) => {
        const stored = byId.get(note.id);
        return stored ? [stored] : [];
      })
      .reverse();
  return [
    ...sorted(data.notes.filter((note) => note.deletedAt !== undefined)),
    ...sorted(data.notes.filter((note) => note.deletedAt === undefined)),
  ];
};

/**
 * @param data - guest data
 * @param movedNoteIds - notes already in the account
 * @param keptTagIds - tags that must stay (failed ones)
 * @returns what is left on this device, or undefined when nothing is
 */
export const getRemaining = (
  data: GuestData,
  movedNoteIds: Set<number>,
  keptTagIds: Set<number>,
): GuestData | undefined => {
  const notes = data.notes.filter((note) => !movedNoteIds.has(note.id));
  const usedTags = new Set(notes.flatMap((note) => note.categoryIds));
  const categories: NoteCategory[] = data.categories.filter(
    (tag) => keptTagIds.has(tag.id) || usedTags.has(tag.id),
  );
  if (notes.length === 0 && categories.length === 0) return undefined;
  return { ...data, notes, categories };
};
