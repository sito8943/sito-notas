import { useCallback, useEffect, useRef, useState } from "react";

// providers
import { useAccount } from "@/features/auth";
import { useNoteClient } from "@/features/notes/hooks/useNoteClient";
import { useCategoryClient } from "@/features/notes/hooks/useCategoryClient";

// features
import { useTrackFeature } from "@/features/privacy";

// utils
import { queryClient } from "@/shared/lib/queryClient";

// constants
import { ReactQueryKeys } from "@/features/notes/constants";

// services
import { GuestStore, migrateGuestData } from "@/features/notes/services";

import { GUEST_MIGRATION_DISMISSED_KEY } from "./constants";
import { GuestMigrationPhase } from "./types";
import type { UseGuestMigrationResult } from "./types";

const NO_PROGRESS = { done: 0, total: 0 };

/**
 * Offers to move the guest notes and tags to the account after signing in.
 * Nothing moves without the user's consent; "keep" is remembered for the
 * session only.
 * @returns dialog state and the migrate/keep actions
 */
function useGuestMigration(): UseGuestMigrationResult {
  const { account, isGuest } = useAccount();
  const noteClient = useNoteClient();
  const categoryClient = useCategoryClient();
  const track = useTrackFeature();

  const userId = account.user?.id;
  const signedIn = userId !== undefined && !isGuest;

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<GuestMigrationPhase>(
    GuestMigrationPhase.Asking,
  );
  const [counts, setCounts] = useState({ notes: 0, tags: 0 });
  const [progress, setProgress] = useState(NO_PROGRESS);
  const [failed, setFailed] = useState(0);
  const running = useRef(false);

  useEffect(() => {
    if (!signedIn) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(GUEST_MIGRATION_DISMISSED_KEY)) return;
    const { notes, categories } = new GuestStore(localStorage).read();
    if (notes.length + categories.length === 0) return;
    setCounts({ notes: notes.length, tags: categories.length });
    setPhase(GuestMigrationPhase.Asking);
    setOpen(true);
  }, [signedIn, userId]);

  const migrate = useCallback(() => {
    if (running.current) return;
    running.current = true;
    track(
      phase === GuestMigrationPhase.Failed
        ? "auth.guest_migrate_retry"
        : "auth.guest_migrate_accept",
    );
    setPhase(GuestMigrationPhase.Running);
    setProgress(NO_PROGRESS);
    void (async () => {
      try {
        const store = new GuestStore(localStorage);
        const result = await migrateGuestData({
          store,
          notes: noteClient,
          tags: categoryClient,
          onProgress: setProgress,
        });
        if (result.failed === 0) {
          setOpen(false);
        } else {
          setFailed(result.failed);
          setCounts({
            notes: result.remainingNotes,
            tags: result.remainingTags,
          });
          setPhase(GuestMigrationPhase.Failed);
        }
      } catch (error) {
        console.error(error);
        const { notes, categories } = new GuestStore(localStorage).read();
        setFailed(notes.length + categories.length);
        setPhase(GuestMigrationPhase.Failed);
      } finally {
        running.current = false;
        await queryClient.invalidateQueries({
          queryKey: [ReactQueryKeys.Notes],
        });
        await queryClient.invalidateQueries({
          queryKey: [ReactQueryKeys.Tags],
        });
      }
    })();
  }, [categoryClient, noteClient, phase, track]);

  const keep = useCallback(() => {
    if (running.current) return;
    track("auth.guest_migrate_keep");
    sessionStorage.setItem(GUEST_MIGRATION_DISMISSED_KEY, "1");
    setOpen(false);
  }, [track]);

  return { open, phase, ...counts, progress, failed, migrate, keep };
}

export default useGuestMigration;
