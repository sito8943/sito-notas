import { useTranslation } from "react-i18next";

// @sito/ui
import { LoadError } from "@sito/ui";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faRotateRight,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

// utils
import { getRequestErrorKey } from "@/shared/lib/errors";
import { errorIdOf } from "@/shared/lib/http";

// hooks
import { useTrackFeature } from "@/features/privacy";

import type { LoadFailedProps } from "./types";

/**
 * A failed load in plain words, with Retry and the server's error id (and a
 * copy button) when there is one. Only the broken box shows it.
 */
function LoadFailed({
  error,
  onRetry,
  message,
  compact,
  className,
}: LoadFailedProps) {
  const { t } = useTranslation();
  const track = useTrackFeature();

  return (
    <LoadError
      className={className}
      compact={compact}
      message={message ?? t(getRequestErrorKey(error))}
      icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
      retryLabel={t("_accessibility:loadError.retry")}
      retryIcon={<FontAwesomeIcon icon={faRotateRight} />}
      onRetry={() => {
        track("notes.retry_load");
        onRetry();
      }}
      errorId={errorIdOf(error)}
      errorIdLabel={t("_accessibility:loadError.errorId")}
      copyLabel={t("_accessibility:loadError.copy")}
      copiedLabel={t("_accessibility:loadError.copied")}
      copyFailedLabel={t("_accessibility:loadError.copyFailed")}
    />
  );
}

export default LoadFailed;
