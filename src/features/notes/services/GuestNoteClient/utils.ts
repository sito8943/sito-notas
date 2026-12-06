import type { StoredNote } from "@/features/notes/services/GuestStore";

/**
 * @param notes - stored notes
 * @param id - note to change
 * @param changes - fields to overwrite
 * @returns a copy of the list with the note changed
 */
export const patchNote = (
  notes: StoredNote[],
  id: number,
  changes: Partial<Omit<StoredNote, "id">>,
): StoredNote[] =>
  notes.map((note) => (note.id === id ? { ...note, ...changes } : note));
