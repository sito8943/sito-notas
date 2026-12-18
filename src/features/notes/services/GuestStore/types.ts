import type { Note, NoteCategory } from "@/features/notes/models";

/** A guest note as saved: tags are kept by id so renaming a tag reaches every note */
export type StoredNote = Omit<Note, "categories" | "owner" | "permission"> & {
  categoryIds: number[];
};

/** Everything guest mode keeps in this browser */
export interface GuestData {
  notes: StoredNote[];
  categories: NoteCategory[];
  /** Next local id for a note */
  nextNoteId: number;
  /** Next local id for a tag */
  nextCategoryId: number;
}

/** Minimal storage the guest store needs (localStorage in the app) */
export type GuestStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
