import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

// @sito/ui
import { useToast } from "@sito/ui";

// providers
import { useNoteClient } from "@/features/notes/hooks/useNoteClient";
import { useDataScope } from "@/features/auth";

// utils
import { getRequestErrorKey } from "@/shared/lib/errors";
import { NoteQueryScope, getTrashKey } from "@/features/notes/constants";

import type { UseTrashResult } from "./types";
import { refreshNoteScopes } from "./utils";

/**
 * Trashed notes of the user, with restore and delete-for-good
 * @returns notes, loading flag and mutations
 */
function useTrash(): UseTrashResult {
  const { t } = useTranslation();
  const toast = useToast();
  const noteClient = useNoteClient();
  const scope = useDataScope();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: getTrashKey(scope),
    queryFn: () => noteClient.listTrash(),
    enabled: scope !== undefined,
  });

  const onError = (mutationError: Error) => {
    console.error(mutationError);
    toast({ message: t(getRequestErrorKey(mutationError)), color: "error" });
  };

  const restore = useMutation({
    mutationFn: (ids: number[]) => noteClient.restore(ids),
    onSuccess: async (_count, ids) => {
      // Restoring changes both lists; deleting only the trash
      await refreshNoteScopes([NoteQueryScope.Trash, NoteQueryScope.List]);
      toast({
        message: t("_pages:trash.restored", { count: ids.length }),
        color: "success",
      });
    },
    onError,
  });

  const removePermanently = useMutation({
    mutationFn: (ids: number[]) => noteClient.removePermanently(ids),
    onSuccess: async (_count, ids) => {
      await refreshNoteScopes([NoteQueryScope.Trash]);
      toast({
        message: t("_pages:trash.deleted", { count: ids.length }),
        color: "success",
      });
    },
    onError,
  });

  return {
    notes: data,
    isLoading,
    isError,
    error,
    retry: () => void refetch(),
    restore,
    removePermanently,
  };
}

export default useTrash;
