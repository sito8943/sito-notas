import { useQuery } from "@tanstack/react-query";

// providers
import { useAppApiClient } from "@/shared/providers/ApiClientProvider";
import { useDataScope } from "@/features/auth";

// utils
import { getSharedNotesKey } from "@/features/notes/constants";

import type { UseSharedNotesResult } from "./types";

/**
 * Notes other users shared with the signed-in user
 * @returns notes (last edited first) and loading flag
 */
function useSharedNotes(): UseSharedNotesResult {
  const appApiClient = useAppApiClient();
  const scope = useDataScope();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: getSharedNotesKey(scope),
    queryFn: () => appApiClient.Note.listShared(),
    // Sharing needs an account: guests have no shared notes
    enabled: typeof scope === "number",
  });

  return {
    notes: data,
    isLoading,
    isError,
    error,
    retry: () => void refetch(),
  };
}

export default useSharedNotes;
