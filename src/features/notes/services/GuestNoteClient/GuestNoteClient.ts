import { HttpError } from "@sito/app-core";

import { DAY_MS, TRASH_RETENTION_DAYS } from "@/features/notes/constants";
import type { Note } from "@/features/notes/models";
import type { GuestStore } from "@/features/notes/services/GuestStore";
import { toGuestNote } from "@/features/notes/services/GuestStore";
import type {
  CreateNoteInput,
  NoteClientContract,
  SetFavoriteInput,
  SetNoteTagsInput,
  UpdateNoteInput,
} from "@/features/notes/services/NoteApiClient/types";
import {
  sortByDeletedAtDesc,
  sortByPosition,
} from "@/features/notes/services/NoteApiClient/utils";

import { patchNote } from "./utils";

/**
 * Notes for guest mode, kept in browser storage instead of the Notes API.
 * Mirrors the API: soft delete to the trash, manual order, and the trash
 * purge the server runs after TRASH_RETENTION_DAYS.
 */
export class GuestNoteClient implements NoteClientContract {
  private readonly store: GuestStore;
  private readonly now: () => number;

  /**
   * @param store - guest storage
   * @param now - clock (epoch ms), replaceable in tests
   */
  constructor(store: GuestStore, now: () => number = Date.now) {
    this.store = store;
    this.now = now;
  }

  list(): Promise<Note[]> {
    const { notes, categories } = this.store.read();
    return Promise.resolve(
      sortByPosition(
        notes
          .filter((note) => note.deletedAt === undefined)
          .map((note) => toGuestNote(note, categories)),
      ),
    );
  }

  listTrash(): Promise<Note[]> {
    const cutoff = this.now() - TRASH_RETENTION_DAYS * DAY_MS;
    const data = this.store.update((current) => {
      const notes = current.notes.filter(
        (note) => note.deletedAt === undefined || note.deletedAt > cutoff,
      );
      return { data: { ...current, notes }, result: { ...current, notes } };
    });
    return Promise.resolve(
      sortByDeletedAtDesc(
        data.notes
          .filter((note) => note.deletedAt !== undefined)
          .map((note) => toGuestNote(note, data.categories)),
      ),
    );
  }

  getById(id: number): Promise<Note> {
    const { notes, categories } = this.store.read();
    const note = notes.find((item) => item.id === id);
    if (!note) return Promise.reject(new HttpError(404, "Note not found"));
    return Promise.resolve(toGuestNote(note, categories));
  }

  create(input: CreateNoteInput): Promise<number> {
    const id = this.store.update((data) => {
      const now = this.now();
      const known = new Set(data.categories.map((tag) => tag.id));
      const newId = data.nextNoteId;
      return {
        data: {
          ...data,
          notes: [
            ...data.notes,
            {
              id: newId,
              title: input.title,
              content: input.content,
              categoryIds: [...new Set(input.tagIds ?? [])].filter((tagId) =>
                known.has(tagId),
              ),
              favorite: false,
              createdAt: now,
              updatedAt: now,
            },
          ],
          nextNoteId: newId + 1,
        },
        result: newId,
      };
    });
    return Promise.resolve(id);
  }

  update(input: UpdateNoteInput): Promise<number> {
    return this.patch(input.id, {
      title: input.title,
      content: input.content,
      updatedAt: this.now(),
    });
  }

  setFavorite(input: SetFavoriteInput): Promise<number> {
    return this.patch(input.id, { favorite: input.favorite });
  }

  setTags(input: SetNoteTagsInput): Promise<number> {
    return this.patch(input.id, {
      categoryIds: [...new Set(input.tagIds)],
      updatedAt: this.now(),
    });
  }

  remove(ids: number[]): Promise<number> {
    const targets = new Set(ids);
    const deletedAt = this.now();
    let count = 0;
    this.store.update((data) => ({
      data: {
        ...data,
        notes: data.notes.map((note) => {
          if (!targets.has(note.id) || note.deletedAt !== undefined)
            return note;
          count++;
          return { ...note, deletedAt };
        }),
      },
      result: undefined,
    }));
    return Promise.resolve(count);
  }

  reorder(ids: number[]): Promise<number> {
    const positions = new Map<number, number>();
    ids.forEach((id, index) => {
      if (!positions.has(id)) positions.set(id, index);
    });
    let count = 0;
    this.store.update((data) => ({
      data: {
        ...data,
        notes: data.notes.map((note) => {
          const position = positions.get(note.id);
          if (position === undefined || note.deletedAt !== undefined)
            return note;
          count++;
          return { ...note, position };
        }),
      },
      result: undefined,
    }));
    return Promise.resolve(count);
  }

  restore(ids: number[]): Promise<number> {
    const targets = new Set(ids);
    let count = 0;
    this.store.update((data) => ({
      data: {
        ...data,
        notes: data.notes.map((note) => {
          if (!targets.has(note.id) || note.deletedAt === undefined)
            return note;
          count++;
          const { deletedAt: _deletedAt, ...restored } = note;
          return restored;
        }),
      },
      result: undefined,
    }));
    return Promise.resolve(count);
  }

  removePermanently(ids: number[]): Promise<number> {
    const targets = new Set(ids);
    let count = 0;
    this.store.update((data) => ({
      data: {
        ...data,
        notes: data.notes.filter((note) => {
          const drop = targets.has(note.id) && note.deletedAt !== undefined;
          if (drop) count++;
          return !drop;
        }),
      },
      result: undefined,
    }));
    return Promise.resolve(count);
  }

  /** Applies a change to one note; rejects with a 404 when it does not exist */
  private patch(
    id: number,
    changes: Parameters<typeof patchNote>[2],
  ): Promise<number> {
    const found = this.store.update((data) => {
      const exists = data.notes.some((note) => note.id === id);
      return {
        data: exists
          ? { ...data, notes: patchNote(data.notes, id, changes) }
          : data,
        result: exists,
      };
    });
    return found
      ? Promise.resolve(id)
      : Promise.reject(new HttpError(404, "Note not found"));
  }
}
