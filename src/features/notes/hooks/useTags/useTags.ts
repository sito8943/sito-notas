import { useQuery } from "@tanstack/react-query";

// providers
import { useCategoryClient } from "@/features/notes/hooks/useCategoryClient";
import { useDataScope } from "@/features/auth";

// constants
import { getTagsKey } from "@/features/notes/constants";

// models
import type { NoteCategory } from "@/features/notes/models";

import { NO_TAGS } from "./constants";

/**
 * Every tag of the user, sorted by name
 * @returns tags and loading flag
 */
function useTags(): { tags: NoteCategory[]; isLoading: boolean } {
  const categoryClient = useCategoryClient();
  const scope = useDataScope();

  const { data, isLoading } = useQuery({
    queryKey: getTagsKey(scope),
    queryFn: () => categoryClient.list(),
    enabled: scope !== undefined,
  });

  return { tags: data ?? NO_TAGS, isLoading };
}

export default useTags;
