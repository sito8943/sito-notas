import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";

// utils
import { removeFromLocal, toLocal } from "@/shared/lib/storage";
import { queryClient } from "@/shared/lib/queryClient";
import {
  getNotesListKey,
  GUEST_SCOPE,
  NOTES_STORAGE_KEY,
  ReactQueryKeys,
} from "@/features/notes/constants";

// providers
import { useDataScope } from "@/features/auth";
import { useNoteClient } from "@/features/notes/hooks/useNoteClient";

// models
import type { Note } from "@/features/notes/models";

import { CacheContext } from "./CacheContext";
import type { CacheProviderProps } from "./types";
import { readCachedNotes } from "./utils";

/**
 * CacheProvider: the user's notes, persisted locally for offline use and
 * cleared when the session ends. Guest notes are never wiped: they are the
 * guest's only copy.
 */
function CacheProvider({ children }: CacheProviderProps) {
  const noteClient = useNoteClient();

  const scope = useDataScope();

  const {
    data,
    error,
    isError,
    isLoading,
    isFetching,
    isPending,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: getNotesListKey(scope),
    queryFn: () => noteClient.list(),
    enabled: scope !== undefined,
  });

  const [cachedData, setCache] = useState<Note[] | undefined>();

  useEffect(() => {
    if (scope === undefined) {
      removeFromLocal(NOTES_STORAGE_KEY);
      queryClient.removeQueries({ queryKey: [ReactQueryKeys.Notes] });
      setCache(undefined);
      return;
    }
    if (scope === GUEST_SCOPE) {
      // Guest notes already live in localStorage (the guest store); the
      // offline cache is for the signed-in user and must not hold them
      setCache(data);
      return;
    }
    if (data) {
      toLocal(NOTES_STORAGE_KEY, data);
      setCache(data);
      return;
    }
    setCache(readCachedNotes());
  }, [data, scope]);

  const refresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: getNotesListKey(scope) }),
    [scope],
  );

  const retry = useCallback(() => void refetch(), [refetch]);

  const value = useMemo(
    () => ({
      isLoading,
      isError,
      error,
      retry,
      isSyncing: isFetching || isPending || isRefetching,
      refresh,
      cache: cachedData,
      localSet: setCache,
    }),
    [
      isLoading,
      isError,
      error,
      retry,
      isFetching,
      isPending,
      isRefetching,
      refresh,
      cachedData,
    ],
  );

  return (
    <CacheContext.Provider value={value}>{children}</CacheContext.Provider>
  );
}

export default CacheProvider;
