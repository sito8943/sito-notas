import { HttpError } from "@sito/app-core";

import type { NoteCategory } from "@/features/notes/models";
import type { CategoryClientContract } from "@/features/notes/services/CategoryApiClient/types";
import type {
  CreateTagInput,
  UpdateTagInput,
} from "@/features/notes/services/CategoryApiClient/types";
import type { GuestStore } from "@/features/notes/services/GuestStore";
import { sortTagsByName } from "@/features/notes/utils";

/** Same rule as the API: a tag name is unique, ignoring case */
const sameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Tags for guest mode, kept in browser storage instead of the Notes API
 */
export class GuestCategoryClient implements CategoryClientContract {
  private readonly store: GuestStore;

  constructor(store: GuestStore) {
    this.store = store;
  }

  list(): Promise<NoteCategory[]> {
    return Promise.resolve(sortTagsByName(this.store.read().categories));
  }

  create(input: CreateTagInput): Promise<number> {
    try {
      return Promise.resolve(
        this.store.update((data) => {
          if (data.categories.some((tag) => sameName(tag.name, input.name)))
            throw new HttpError(409, "Tag already exists");
          const id = data.nextCategoryId;
          return {
            data: {
              ...data,
              categories: [
                ...data.categories,
                {
                  id,
                  name: input.name,
                  ...(input.color ? { color: input.color } : {}),
                },
              ],
              nextCategoryId: id + 1,
            },
            result: id,
          };
        }),
      );
    } catch (error) {
      return Promise.reject(error);
    }
  }

  update(input: UpdateTagInput): Promise<number> {
    try {
      this.store.update((data) => {
        if (!data.categories.some((tag) => tag.id === input.id))
          throw new HttpError(404, "Tag not found");
        if (
          data.categories.some(
            (tag) => tag.id !== input.id && sameName(tag.name, input.name),
          )
        )
          throw new HttpError(409, "Tag already exists");
        return {
          data: {
            ...data,
            categories: data.categories.map((tag) =>
              tag.id === input.id
                ? {
                    id: input.id,
                    name: input.name,
                    ...(input.color ? { color: input.color } : {}),
                  }
                : tag,
            ),
          },
          result: undefined,
        };
      });
      return Promise.resolve(input.id);
    } catch (error) {
      return Promise.reject(error);
    }
  }

  removePermanently(ids: number[]): Promise<number> {
    const targets = new Set(ids);
    let count = 0;
    this.store.update((data) => ({
      data: {
        ...data,
        categories: data.categories.filter((tag) => {
          const drop = targets.has(tag.id);
          if (drop) count++;
          return !drop;
        }),
        // Notes keep existing without the deleted tags
        notes: data.notes.map((note) => ({
          ...note,
          categoryIds: note.categoryIds.filter((id) => !targets.has(id)),
        })),
      },
      result: undefined,
    }));
    return Promise.resolve(count);
  }
}
