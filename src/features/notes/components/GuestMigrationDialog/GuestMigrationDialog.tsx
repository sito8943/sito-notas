import { useTranslation } from "react-i18next";

// components
import { ConfirmDialog } from "@/shared/components/organisms/ConfirmDialog";

// hooks
import {
  GuestMigrationPhase,
  useGuestMigration,
} from "@/features/notes/hooks/useGuestMigration";

import { getItemsText } from "./utils";

/** After sign-in, offers to move the guest notes and tags to the account */
function GuestMigrationDialog() {
  const { t } = useTranslation();
  const { open, phase, notes, tags, progress, failed, migrate, keep } =
    useGuestMigration();

  const running = phase === GuestMigrationPhase.Running;
  const items = getItemsText(t, notes, tags);

  const description = {
    [GuestMigrationPhase.Asking]: t("_pages:guestMigration.question", {
      items,
    }),
    [GuestMigrationPhase.Running]: t("_pages:guestMigration.progress", {
      done: Math.min(progress.done + 1, progress.total),
      total: progress.total,
    }),
    [GuestMigrationPhase.Failed]: t("_pages:guestMigration.failed", {
      count: failed,
    }),
  }[phase];

  return (
    <ConfirmDialog
      open={open}
      title={t("_pages:guestMigration.title")}
      description={description}
      confirmText={
        phase === GuestMigrationPhase.Failed
          ? t("_pages:guestMigration.retry")
          : t("_pages:guestMigration.accept")
      }
      cancelText={t("_pages:guestMigration.keep")}
      closeLabel={t("_accessibility:buttons.close")}
      onConfirm={migrate}
      onClose={keep}
      isLoading={running}
    />
  );
}

export default GuestMigrationDialog;
