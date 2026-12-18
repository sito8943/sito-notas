export type NotesEmptyKind =
  "firstUse" | "noResults" | "noFavorites" | "noTagged";

export interface NotesEmptyProps {
  kind: NotesEmptyKind;
  /** What the user searched (shown by `noResults`) */
  query: string;
  onAdd: () => void;
  onClear: () => void;
  /** A note is being created: the button waits */
  isAdding: boolean;
}
