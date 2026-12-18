import { useQuery } from "@tanstack/react-query";

// providers
import { useCategoryClient } from "@/features/notes/hooks/useCategoryClient";
import { useDataScope } from "@/features/auth";

// constants
import { getTagsKey } from "@/features/notes/constants";

// models
import type { UseTagsResult } from "./types";

/**
 * Every tag of the user, sorted by name
 * @returns tags (undefined until loaded), loading and error state
 */
function useTags(): UseTagsResult {
  const categoryClient = useCategoryClient();
  const scope = useDataScope();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: getTagsKey(scope),
    queryFn: () => categoryClient.list(),
    enabled: scope !== undefined,
  });

  return {
    tags: data,
    isLoading,
    isError,
    error,
    retry: () => void refetch(),
  };
}

export default useTags;
