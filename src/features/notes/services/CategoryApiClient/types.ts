import type { NoteCategory } from "@/features/notes/models";

export type CreateTagInput = Pick<NoteCategory, "name" | "color">;

export type UpdateTagInput = Pick<NoteCategory, "id" | "name" | "color">;

/** The tag operations the app uses; the Notes API and guest mode both provide them */
export interface CategoryClientContract {
  /** @returns every tag, sorted by name */
  list: () => Promise<NoteCategory[]>;
  /** @returns id of the new tag; rejects with a 409 HttpError when the name exists */
  create: (input: CreateTagInput) => Promise<number>;
  /** @returns id of the tag; rejects with a 409 HttpError when another tag has the name */
  update: (input: UpdateTagInput) => Promise<number>;
  /** Deletes tags for good; notes keep existing without them */
  removePermanently: (ids: number[]) => Promise<number>;
}
