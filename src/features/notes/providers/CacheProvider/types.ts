import type { Dispatch, ReactNode, SetStateAction } from "react";

import type { Note } from "@/features/notes/models";

export interface CacheContextValue {
  /** First load, nothing known yet */
  isLoading: boolean;
  /** The last load failed (`cache` may still hold the saved copy) */
  isError: boolean;
  error: Error | null;
  /** Tries the load again */
  retry: () => void;
  isSyncing: boolean;
  refresh: () => Promise<void>;
  /** undefined while loading or when it failed with no saved copy */
  cache: Note[] | undefined;
  localSet: Dispatch<SetStateAction<Note[] | undefined>>;
}

export interface CacheProviderProps {
  children: ReactNode;
}
