import { useMemo } from "react";

// providers
import { useAccount } from "@/features/auth";
import { useAppApiClient } from "@/shared/providers/ApiClientProvider";

// services
import {
  GuestNoteClient,
  GuestStore,
  type NoteClientContract,
} from "@/features/notes/services";

/**
 * @returns the Notes API client, or the browser-storage one in guest mode
 */
function useNoteClient(): NoteClientContract {
  const appApiClient = useAppApiClient();
  const { isGuest } = useAccount();

  return useMemo(
    () =>
      isGuest
        ? new GuestNoteClient(new GuestStore(localStorage))
        : appApiClient.Note,
    [appApiClient, isGuest],
  );
}

export default useNoteClient;
