import clsx from "clsx";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import loadable from "@loadable/component";
import { useIsMutating } from "@tanstack/react-query";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAdd } from "@fortawesome/free-solid-svg-icons";

// @sito/ui
import { Spinner, useContextMenu, useDelayedFlag } from "@sito/ui";

// providers
import { useSearch } from "@/features/notes/providers/SearchProvider";
import { useCache } from "@/features/notes/providers/CacheProvider";

// hooks
import {
  ADD_NOTE_MUTATION_KEY,
  useAddNote,
} from "@/features/notes/hooks/useAddNote";
import { NEW_NOTE_ARIA_SHORTCUT } from "@/features/notes/hooks/useNewNoteShortcut";
import { useRemoveNote } from "@/features/notes/hooks/useRemoveNote";
import {
  mergeVisibleOrder,
  moveId,
  useReorderNotes,
} from "@/features/notes/hooks/useReorderNotes";

// components
import { FAB } from "@/shared/components/atoms/FAB";
import { LoadFailed } from "@/shared/components/molecules/LoadFailed";
import { Syncing } from "@/shared/components/atoms/Syncing";
import { SyncFailed } from "@/shared/components/atoms/SyncFailed";
import { RemoveNoteDialog } from "@/features/notes/components/RemoveNoteDialog";
import { NotesGrid } from "@/features/notes/components/NotesGrid";
import { NotesEmpty } from "@/features/notes/components/NotesEmpty";
import { NoteContextMenu } from "@/features/notes/components/NoteContextMenu";
import { NoteTagsDialog } from "@/features/notes/components/NoteTagsDialog";
import { useAccount } from "@/features/auth";
import { useTrackFeature } from "@/features/privacy";
import { ShareNoteDialog } from "@/features/notes/components/ShareNoteDialog";

// utils
import { getNotesEmptyKind } from "@/features/notes/components/NotesEmpty/utils";

// models
import type { Note } from "@/features/notes/models";

// styles
import "./styles.css";

// lazy
const PreviewNote = loadable(
  () => import("@/features/notes/components/PreviewNote/PreviewNote"),
);

function Notes() {
  const { t } = useTranslation();

  const {
    searchFunction,
    searchValue,
    setSearchValue,
    favoritesOnly,
    categoryId,
  } = useSearch();

  const { cache, isLoading, isError, error, retry, isSyncing } = useCache();

  // Note waiting for the user to confirm the move to the trash
  const [toRemove, setToRemove] = useState<number | null>(null);
  const removeNote = useRemoveNote({ onRemoved: () => setToRemove(null) });

  const reorderNotes = useReorderNotes();
  const { mutate: reorder } = reorderNotes;

  const visible = useMemo(
    () => cache?.filter(searchFunction) ?? [],
    [cache, searchFunction],
  );

  // Reorder the visible cards; notes hidden by the filter keep their slots
  const moveNote = useCallback(
    (fromId: number, toId: number) => {
      if (!cache) return;
      const visibleIds = moveId(
        visible.map((note) => note.id),
        fromId,
        toId,
      );
      reorder(
        mergeVisibleOrder(
          cache.map((note) => note.id),
          visibleIds,
        ),
      );
    },
    [cache, visible, reorder],
  );

  // Card menu (right click), "add to tag" and "share" dialogs. Only
  // ids are kept so both always show the latest version of the note.
  const menu = useContextMenu<number>();
  const { openAt } = menu;
  const [tagNoteId, setTagNoteId] = useState<number | null>(null);
  const menuNote = cache?.find((note) => note.id === menu.payload) ?? null;
  const [shareNoteId, setShareNoteId] = useState<number | null>(null);
  const tagNote = cache?.find((note) => note.id === tagNoteId) ?? null;
  const shareNote = cache?.find((note) => note.id === shareNoteId) ?? null;

  const openMenu = useCallback(
    (noteId: number, x: number, y: number) => openAt(x, y, noteId),
    [openAt],
  );

  const renderNote = useCallback(
    (note: Note) => (
      <PreviewNote
        note={note}
        onDelete={setToRemove}
        onAddTags={setTagNoteId}
        onShare={setShareNoteId}
      />
    ),
    [],
  );

  const track = useTrackFeature();
  const { isGuest } = useAccount();
  const addNote = useAddNote();
  // Any add button (this FAB or the mobile bottom navigation)
  const isAdding = useIsMutating({ mutationKey: ADD_NOTE_MUTATION_KEY }) > 0;

  // A failed load leaves `cache` undefined: never an empty state then
  const emptyKind = getNotesEmptyKind({
    total: cache?.length,
    visible: visible.length,
    query: searchValue,
    favoritesOnly,
    categoryId,
  });

  // Indicators wait before showing and stay a moment, so fast answers
  // show none and slow ones do not blink
  const showSyncing = useDelayedFlag(
    isSyncing || isAdding || removeNote.isPending || reorderNotes.isPending,
  );
  const showSpinner = useDelayedFlag(
    isLoading || isAdding || removeNote.isPending,
  );

  // Refetch keeps the notes on screen, faded, until the answer arrives
  const refreshing = useDelayedFlag(isSyncing && !isLoading && !!cache);

  return (
    <section className="notes">
      <div className={clsx("notes-syncing", showSyncing && "visible")}>
        <Syncing />
      </div>
      {isError && cache && !showSyncing ? (
        <SyncFailed
          label={t("_accessibility:loadError.syncFailed")}
          onRetry={() => {
            track("notes.retry_load");
            retry();
          }}
          className="notes-sync-failed"
        />
      ) : null}
      <FAB
        onClick={() => addNote.mutate()}
        disabled={isAdding}
        position="bottom-right"
        aria-label={t("_accessibility:buttons.add")}
        aria-keyshortcuts={NEW_NOTE_ARIA_SHORTCUT}
        icon={<FontAwesomeIcon icon={faAdd} />}
        color="secondary"
        className="notes-fab"
      />
      {isLoading ? (
        <div className="notes-skeletons">
          {[1, 2, 3, 4, 5].map((skeleton) => (
            <div key={skeleton} className="notes-skeleton skeleton-box" />
          ))}
        </div>
      ) : !cache ? (
        // Never "empty": a failed load says so and offers Retry
        isError ? (
          <LoadFailed
            error={error}
            message={t("_accessibility:loadError.notesFailed")}
            onRetry={retry}
          />
        ) : null
      ) : (
        <div
          className="notes-content"
          data-refreshing={refreshing || undefined}
        >
          {isError ? (
            <LoadFailed
              compact
              error={error}
              message={t("_accessibility:loadError.cachedNotes")}
              onRetry={retry}
            />
          ) : null}
          {emptyKind ? (
            <NotesEmpty
              kind={emptyKind}
              query={searchValue.trim()}
              onAdd={() => addNote.mutate()}
              onClear={() => setSearchValue("")}
              isAdding={isAdding}
            />
          ) : (
            <NotesGrid
              notes={visible}
              renderNote={renderNote}
              onMove={moveNote}
              onMenu={openMenu}
            />
          )}
        </div>
      )}
      <div
        className={clsx("notes-spinner", "primary", showSpinner && "visible")}
      >
        <Spinner />
      </div>
      <NoteContextMenu
        open={menu.open}
        position={menu.position}
        note={menuNote}
        onClose={menu.close}
        onAddTags={(note) => setTagNoteId(note.id)}
        onShare={(note) => setShareNoteId(note.id)}
        onDelete={setToRemove}
      />
      <NoteTagsDialog note={tagNote} onClose={() => setTagNoteId(null)} />
      {isGuest ? null : (
        <ShareNoteDialog
          note={shareNote}
          onClose={() => setShareNoteId(null)}
        />
      )}
      <RemoveNoteDialog
        open={toRemove !== null}
        onConfirm={() => toRemove !== null && removeNote.mutate(toRemove)}
        onClose={() => setToRemove(null)}
        isLoading={removeNote.isPending}
      />
    </section>
  );
}

export default Notes;
