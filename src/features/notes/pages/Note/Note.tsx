import clsx from "clsx";
import { useState, type ChangeEvent } from "react";
import type { Editor } from "@tiptap/react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// routes
import { AppRoute } from "@/shared/routes";

// @sito/ui
import { useDelayedFlag, useDialog } from "@sito/ui";

// components
import { Syncing } from "@/shared/components/atoms/Syncing";
import { RemoveNoteDialog } from "@/features/notes/components/RemoveNoteDialog";
import { NoteHeader } from "@/features/notes/components/NoteHeader";
import { NoteMeta } from "@/features/notes/components/NoteMeta";
import { NoteTags } from "@/features/notes/components/NoteTags";
import { useAccount } from "@/features/auth";
import { ShareNoteDialog } from "@/features/notes/components/ShareNoteDialog";
import {
  NoteEditor,
  NoteEditorMode,
  type NoteEditorModeValue,
} from "@/features/notes/components/NoteEditor";

// models
import { SharePermission } from "@/features/notes/models";

// hooks
import { useEscapeKey } from "@/shared/hooks";
import {
  NoteSaveStatus,
  toNoteId,
  useNoteEditor,
} from "@/features/notes/hooks/useNoteEditor";
import { useRemoveNote } from "@/features/notes/hooks/useRemoveNote";
import { useNoteImageUpload } from "@/features/notes/hooks/useNoteImageUpload";
import { useToggleFavorite } from "@/features/notes/hooks/useToggleFavorite";

// styles
import "./styles.css";

function Note() {
  const { id } = useParams();
  const noteId = toNoteId(id);

  const { t } = useTranslation();
  const navigate = useNavigate();

  const {
    note,
    isLoading,
    notFound,
    title,
    content,
    setTitle,
    setContent,
    status,
    discard,
  } = useNoteEditor(noteId);

  const [mode, setMode] = useState<NoteEditorModeValue>(NoteEditorMode.Rich);
  // Rich editor while it is mounted, for the header's undo
  const [editor, setEditor] = useState<Editor | null>(null);
  // Shared with the user: no owner actions; read only without EDIT
  const shared = note?.owner !== undefined;
  const readOnly = shared && note?.permission !== SharePermission.Edit;

  // Escape: Markdown source back to the editor, then out of the note
  useEscapeKey(() => {
    if (mode === NoteEditorMode.Markdown) setMode(NoteEditorMode.Rich);
    else navigate(shared ? AppRoute.Shared : AppRoute.Home);
  });

  const imageUpload = useNoteImageUpload({
    noteId: note?.id ?? null,
    content,
    setContent,
  });

  const { isGuest } = useAccount();
  const removeDialog = useDialog();
  const [sharing, setSharing] = useState(false);
  const toggleFavorite = useToggleFavorite();
  const removeNote = useRemoveNote({
    onRemoved: () => navigate(AppRoute.Home),
  });

  const displayTitle = title || t("_pages:home.notes.untitled");
  const placeholder = t("_pages:note.contentPlaceholder");
  const contentLabel = t("_pages:note.contentLabel");

  const remove = () => {
    if (!note) return;
    discard();
    removeNote.mutate(note.id);
  };

  // Waits before showing and stays a moment: quick saves show nothing
  const showSyncing = useDelayedFlag(
    isLoading ||
      status === NoteSaveStatus.Saving ||
      removeNote.isPending ||
      imageUpload.isUploading,
  );

  return (
    <main className="note">
      <NoteHeader
        title={note ? displayTitle : ""}
        mode={mode}
        onModeChange={setMode}
        favorite={note?.favorite ?? false}
        onToggleFavorite={() =>
          note &&
          toggleFavorite.mutate({ id: note.id, favorite: !note.favorite })
        }
        onShare={() => setSharing(true)}
        onRemove={removeDialog.handleOpen}
        disabled={!note}
        shared={shared}
        editor={editor}
      />
      <div className={clsx("note-syncing", showSyncing && "visible")}>
        <Syncing
          label={
            imageUpload.isUploading
              ? t("_pages:note.uploadingImage")
              : undefined
          }
        />
      </div>
      {isGuest ? null : (
        <ShareNoteDialog
          note={
            sharing && note
              ? { id: note.id, title: displayTitle, content }
              : null
          }
          onClose={() => setSharing(false)}
        />
      )}
      <RemoveNoteDialog
        open={removeDialog.open}
        onConfirm={remove}
        onClose={removeDialog.handleClose}
        isLoading={removeNote.isPending}
      />
      <div className="note-scroll">
        <div className="note-body appear">
          {notFound ? (
            <p className="note-not-found">{t("_pages:note.notFound")}</p>
          ) : isLoading || !note ? (
            <>
              <div className="note-title-skeleton skeleton-box" />
              <div className="note-content-skeleton skeleton-box" />
            </>
          ) : (
            <>
              <div className="note-heading">
                {readOnly ? (
                  <h1 className="note-title">{displayTitle}</h1>
                ) : (
                  <input
                    value={title}
                    onChange={(event: ChangeEvent<HTMLInputElement>) =>
                      setTitle(event.target.value)
                    }
                    placeholder={t("_pages:note.titlePlaceholder")}
                    aria-label={t("_pages:note.titleLabel")}
                    className="note-title"
                  />
                )}
                <NoteMeta
                  updatedAt={note.updatedAt}
                  status={status}
                  owner={note.owner}
                  readOnly={readOnly}
                />
                {shared ? null : <NoteTags note={note} />}
              </div>
              {readOnly ? (
                <NoteEditor
                  key={note.id}
                  content={content}
                  onChange={setContent}
                  placeholder=""
                  label={contentLabel}
                  readOnly
                />
              ) : mode === NoteEditorMode.Markdown ? (
                <textarea
                  value={content}
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                    setContent(event.target.value)
                  }
                  onPaste={imageUpload.onSourcePaste}
                  placeholder={placeholder}
                  aria-label={contentLabel}
                  spellCheck
                  className="note-source"
                />
              ) : (
                <NoteEditor
                  key={note.id}
                  content={content}
                  onChange={setContent}
                  placeholder={placeholder}
                  label={contentLabel}
                  onEditorChange={setEditor}
                  onUploadImage={imageUpload.upload}
                />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default Note;
