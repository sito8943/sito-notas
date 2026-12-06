import type { Note, SharePermissionValue } from "@/features/notes/models";

export interface CreateNoteInput extends Pick<Note, "title" | "content"> {
  /** Tags the note starts with (none by default) */
  tagIds?: number[];
}

export type UpdateNoteInput = Pick<Note, "id" | "title" | "content">;

export type SetFavoriteInput = Pick<Note, "id" | "favorite">;

export interface SetNoteTagsInput {
  id: number;
  /** Every tag the note keeps ([] removes them all) */
  tagIds: number[];
}

export interface ShareNoteInput {
  noteId: number;
  /** Email of a Sito Notas user */
  email: string;
  permission: SharePermissionValue;
}

export interface SetSharePermissionInput {
  noteId: number;
  userId: number;
  permission: SharePermissionValue;
}

export interface UnshareNoteInput {
  noteId: number;
  userId: number;
}

export interface UploadNoteImageInput {
  noteId: number;
  file: File;
}

/** The note operations the app uses; the Notes API and guest mode both provide them */
export interface NoteClientContract {
  /** @returns active notes in the user's manual order, then newest update first */
  list: () => Promise<Note[]>;
  /** @returns trashed notes, most recently deleted first */
  listTrash: () => Promise<Note[]>;
  getById: (id: number) => Promise<Note>;
  /** @returns id of the new note */
  create: (input: CreateNoteInput) => Promise<number>;
  /** Updates title and content; tags are kept */
  update: (input: UpdateNoteInput) => Promise<number>;
  setFavorite: (input: SetFavoriteInput) => Promise<number>;
  /** Replaces the tags of a note */
  setTags: (input: SetNoteTagsInput) => Promise<number>;
  /** Moves notes to the trash; @returns how many moved */
  remove: (ids: number[]) => Promise<number>;
  /** Saves the manual order (every active id, top first); @returns how many updated */
  reorder: (ids: number[]) => Promise<number>;
  /** Takes notes out of the trash; @returns how many restored */
  restore: (ids: number[]) => Promise<number>;
  /** Deletes trashed notes for good; @returns how many deleted */
  removePermanently: (ids: number[]) => Promise<number>;
}
