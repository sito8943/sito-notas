import { useMemo } from "react";

// providers
import { useAccount } from "@/features/auth";
import { useAppApiClient } from "@/shared/providers/ApiClientProvider";

// services
import {
  GuestCategoryClient,
  GuestStore,
  type CategoryClientContract,
} from "@/features/notes/services";

/**
 * @returns the tags API client, or the browser-storage one in guest mode
 */
function useCategoryClient(): CategoryClientContract {
  const appApiClient = useAppApiClient();
  const { isGuest } = useAccount();

  return useMemo(
    () =>
      isGuest
        ? new GuestCategoryClient(new GuestStore(localStorage))
        : appApiClient.Category,
    [appApiClient, isGuest],
  );
}

export default useCategoryClient;
