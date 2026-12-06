import { useQuery } from "@tanstack/react-query";

// providers
import { useCategoryClient } from "@/features/notes/hooks/useCategoryClient";
import { useAccount } from "@/features/auth";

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
  const { account } = useAccount();
  const userId = account.user?.id;

  const { data, isLoading } = useQuery({
    queryKey: getTagsKey(userId),
    queryFn: () => categoryClient.list(),
    enabled: userId !== undefined,
  });

  return { tags: data ?? NO_TAGS, isLoading };
}

export default useTags;
