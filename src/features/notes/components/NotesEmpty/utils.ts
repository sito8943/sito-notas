import type { NotesEmptyKind } from "./types";

interface EmptyKindInput {
  /** Every note of the user; undefined while loading or after an error */
  total: number | undefined;
  /** Notes left after search and filters */
  visible: number;
  query: string;
  favoritesOnly: boolean;
  categoryId: number | null;
}

/**
 * @returns which empty state the notes list needs, or null when it has notes
 *   (or the list is not known: loading or failed)
 */
export const getNotesEmptyKind = ({
  total,
  visible,
  query,
  favoritesOnly,
  categoryId,
}: EmptyKindInput): NotesEmptyKind | null => {
  if (total === undefined || visible > 0) return null;
  if (total === 0) return "firstUse";
  if (query.trim()) return "noResults";
  if (favoritesOnly) return "noFavorites";
  if (categoryId !== null) return "noTagged";
  return null;
};
