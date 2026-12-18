import type { UseMutationResult } from "@tanstack/react-query";

import type { Note } from "@/features/notes/models";

export interface UseTrashResult {
  /** Trashed notes, most recently deleted first; undefined until loaded */
  notes: Note[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  retry: () => void;
  /** Takes notes out of the trash (ids) */
  restore: UseMutationResult<number, Error, number[]>;
  /** Deletes trashed notes for good (ids) */
  removePermanently: UseMutationResult<number, Error, number[]>;
}
