import type { Note } from "@/features/notes/models";

export interface UseSharedNotesResult {
  /** undefined until loaded: an error is not an empty list */
  notes: Note[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  retry: () => void;
}
