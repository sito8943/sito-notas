import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

// @sito/ui
import { useToast } from "@sito/ui";

// hooks
import { useDebounce } from "@/shared/hooks";

// providers
import { useNoteClient } from "@/features/notes/hooks/useNoteClient";
import { useDataScope } from "@/features/auth";

// utils
import { queryClient } from "@/shared/lib/queryClient";
import { getRequestErrorKey } from "@/shared/lib/errors";
import {
  NoteQueryScope,
  ReactQueryKeys,
  getNoteDetailKey,
} from "@/features/notes/constants";

// models
import type { Note } from "@/features/notes/models";
import type { UpdateNoteInput } from "@/features/notes/services";

import { AUTOSAVE_DELAY_MS, NoteSaveStatus } from "./constants";
import type {
  NoteSaveStatus as SaveStatus,
  UseNoteEditorResult,
} from "./types";

/**
 * Loads a note and saves title/content edits after a short pause. Edits
 * still waiting for the pause are saved when the editor closes.
 * @param noteId - note to edit (undefined when the route id is invalid)
 * @returns note state, setters and save status
 */
function useNoteEditor(noteId: number | undefined): UseNoteEditorResult {
  const { t } = useTranslation();
  const toast = useToast();
  const noteClient = useNoteClient();
  const scope = useDataScope();

  const detailKey = getNoteDetailKey(scope, noteId ?? 0);

  const {
    data: note,
    isLoading,
    isError,
  } = useQuery({
    queryKey: detailKey,
    queryFn: () => noteClient.getById(noteId ?? 0),
    enabled: noteId !== undefined,
  });

  // Latest edits; the note itself stays the source until the user types
  const [draft, setDraft] = useState<UpdateNoteInput | null>(null);
  const debouncedDraft = useDebounce(draft, AUTOSAVE_DELAY_MS);
  // Edits not sent yet, flushed if the editor closes before the pause ends
  const pendingRef = useRef<UpdateNoteInput | null>(null);

  const {
    mutate,
    isPending,
    isError: saveFailed,
    isSuccess,
  } = useMutation({
    mutationFn: (input: UpdateNoteInput) => noteClient.update(input),
    onSuccess: (_result, input) => {
      queryClient.setQueryData<Note>(
        getNoteDetailKey(scope, input.id),
        (current) =>
          current
            ? {
                ...current,
                title: input.title,
                content: input.content,
                updatedAt: Date.now(),
              }
            : current,
      );
    },
    onError: (mutationError) => {
      console.error(mutationError);
      toast({ message: t(getRequestErrorKey(mutationError)), color: "error" });
    },
  });

  useEffect(() => {
    if (!debouncedDraft) return;
    if (pendingRef.current === debouncedDraft) pendingRef.current = null;
    mutate(debouncedDraft);
  }, [debouncedDraft, mutate]);

  // Latest scope/toast/t for the cleanup below, which must only run on unmount
  const flushEnvRef = useRef({ scope, t, toast });
  useEffect(() => {
    flushEnvRef.current = { scope, t, toast };
  });

  // Leaving within the pause: save what is left, then refresh the list
  useEffect(
    () => () => {
      const pending = pendingRef.current;
      if (!pending) return;
      pendingRef.current = null;
      noteClient
        .update(pending)
        .then(() =>
          Promise.all(
            [NoteQueryScope.List, NoteQueryScope.Shared].map((queryScope) =>
              queryClient.invalidateQueries({
                queryKey: [ReactQueryKeys.Notes, queryScope],
              }),
            ),
          ),
        )
        .catch((flushError: unknown) => {
          console.error(flushError);
          const env = flushEnvRef.current;
          // Keep what was typed in the cached note so reopening shows it
          queryClient.setQueryData<Note>(
            getNoteDetailKey(env.scope, pending.id),
            (current) =>
              current
                ? {
                    ...current,
                    title: pending.title,
                    content: pending.content,
                  }
                : current,
          );
          env.toast({
            message: env.t("_pages:note.flushFailed"),
            color: "error",
          });
        });
    },
    [noteClient],
  );

  // A save from someone else replaced the note: show it unless there are
  // edits of our own still to send (ours then win and reach them too)
  useEffect(() => {
    if (!note || pendingRef.current || isPending) return;
    setDraft((current) =>
      current &&
      (current.title !== note.title || current.content !== note.content)
        ? null
        : current,
    );
  }, [note, isPending]);

  const title = draft?.title ?? note?.title ?? "";
  const content = draft?.content ?? note?.content ?? "";

  const edit = useCallback(
    (changes: Partial<Pick<UpdateNoteInput, "title" | "content">>) => {
      if (!note) return;
      setDraft((current) => {
        const next: UpdateNoteInput = {
          id: note.id,
          title: current?.title ?? note.title,
          content: current?.content ?? note.content,
          ...changes,
        };
        pendingRef.current = next;
        return next;
      });
    },
    [note],
  );

  const setTitle = useCallback(
    (value: string) => edit({ title: value }),
    [edit],
  );
  const setContent = useCallback(
    (value: string) => edit({ content: value }),
    [edit],
  );

  const discard = useCallback(() => {
    pendingRef.current = null;
    setDraft(null);
  }, []);

  // Saving only while a request is in flight; edits still waiting for the
  // pause show no status (a stale "Saved" would be wrong, a spinner noisy)
  const waiting = draft !== null && draft !== debouncedDraft;
  let status: SaveStatus = NoteSaveStatus.Idle;
  if (isPending) status = NoteSaveStatus.Saving;
  else if (waiting) status = NoteSaveStatus.Idle;
  else if (saveFailed) status = NoteSaveStatus.Error;
  else if (isSuccess) status = NoteSaveStatus.Saved;

  return {
    note,
    isLoading,
    notFound: noteId === undefined || isError,
    title,
    content,
    setTitle,
    setContent,
    status,
    discard,
  };
}

export default useNoteEditor;
