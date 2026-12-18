// @sito/ui
import { Spinner } from "@sito/ui";

import type { SyncingProps } from "./types";

import "./styles.css";

function Syncing({ label }: SyncingProps) {
  return (
    <span className="syncing">
      <Spinner label={label} />
    </span>
  );
}

export default Syncing;
