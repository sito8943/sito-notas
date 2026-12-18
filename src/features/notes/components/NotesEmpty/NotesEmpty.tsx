import { useTranslation } from "react-i18next";

// @sito/ui
import { Button, EmptyState, NoResults } from "@sito/ui";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAdd, faXmark } from "@fortawesome/free-solid-svg-icons";

// hooks
import { useTrackFeature } from "@/features/privacy";

import type { NotesEmptyProps } from "./types";

import "./styles.css";

/**
 * Nothing to show on the notes list: first use (one button that does it),
 * no search results (names the query, clears it) or an empty filter.
 */
function NotesEmpty({
  kind,
  query,
  onAdd,
  onClear,
  isAdding,
}: NotesEmptyProps) {
  const { t } = useTranslation();
  const track = useTrackFeature();

  if (kind === "noResults") {
    return (
      <NoResults
        className="notes-empty"
        message={t("_pages:home.empty.noResults", { query })}
        clearLabel={t("_pages:home.empty.clear")}
        clearIcon={<FontAwesomeIcon icon={faXmark} />}
        onClear={() => {
          track("notes.clear_search");
          onClear();
        }}
      />
    );
  }

  if (kind === "firstUse") {
    return (
      <EmptyState
        className="notes-empty"
        title={t("_pages:home.empty.title")}
        text={t("_pages:home.empty.text")}
        action={
          <Button
            color="primary"
            className="notes-empty-action"
            disabled={isAdding}
            onClick={() => {
              track("notes.add_from_empty");
              onAdd();
            }}
          >
            <FontAwesomeIcon icon={faAdd} />
            {t("_pages:home.empty.add")}
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      className="notes-empty"
      text={
        kind === "noFavorites"
          ? t("_pages:home.notes.noFavorites")
          : t("_pages:home.notes.noTagged")
      }
    />
  );
}

export default NotesEmpty;
