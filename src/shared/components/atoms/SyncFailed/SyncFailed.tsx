import clsx from "clsx";

// @sito/ui
import { Tooltip } from "@sito/ui";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";

import type { SyncFailedProps } from "./types";

import "./styles.css";

/** Warning marker for a failed refresh; click to try again */
function SyncFailed({ label, onRetry, className }: SyncFailedProps) {
  return (
    <Tooltip label={label} side="top" align="start">
      <button
        type="button"
        aria-label={label}
        onClick={onRetry}
        className={clsx("sync-failed", className)}
      >
        <FontAwesomeIcon icon={faTriangleExclamation} />
      </button>
    </Tooltip>
  );
}

export default SyncFailed;
