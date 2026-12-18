// hooks
import { useMediaColumns } from "@/shared/hooks";

// utils
import {
  NOTES_GRID_COLUMNS,
  NOTES_GRID_MAX_COLUMNS,
} from "@/features/notes/components/NotesGrid/constants";

import type { NotesSkeletonProps } from "./types";
import { getSkeletonColumns } from "./utils";

import "./styles.css";

/** Placeholder cards laid out in the same columns as the notes grid */
function NotesSkeleton({ label }: NotesSkeletonProps) {
  const columns = useMediaColumns(NOTES_GRID_COLUMNS, NOTES_GRID_MAX_COLUMNS);

  return (
    <div className="notes-skeleton-grid" role="status" aria-label={label}>
      {getSkeletonColumns(columns).map((heights, column) => (
        <div key={column} className="notes-skeleton-column" aria-hidden="true">
          {heights.map((height, card) => (
            <div
              key={card}
              style={{ height }}
              className="notes-skeleton-card skeleton-box"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default NotesSkeleton;
