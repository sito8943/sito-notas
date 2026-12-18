import type { NoteCategory } from "@/features/notes/models";

export interface UseTagsResult {
  /** Every tag, sorted by name; undefined until loaded (an error is not "no tags") */
  tags: NoteCategory[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  retry: () => void;
}
