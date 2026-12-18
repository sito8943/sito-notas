import { TAG_COLORS } from "@/features/notes/constants";

import type { GuestMigrationResult, MigrateGuestDataOptions } from "./types";
import { getCreationOrder, getRemaining, normalizeTagName } from "./utils";

/**
 * Moves the guest notes and tags to the signed-in account.
 * Tags are merged by name with the account's tags (only missing ones are
 * created); notes are always created as new. Whatever is moved is removed
 * from this device right away, so a retry never duplicates it; what fails
 * stays. Favorite and trash state are kept; the manual order is kept as the
 * list order but not as a position, and dates restart (the API sets them).
 * @param options - guest store, account clients and a progress callback
 * @returns how many notes moved and what is left on this device
 * @throws when the account's tags cannot be read (nothing was changed)
 */
export const migrateGuestData = async (
  options: MigrateGuestDataOptions,
): Promise<GuestMigrationResult> => {
  const { store, notes, tags, onProgress } = options;
  const data = store.read();
  const total = data.categories.length + data.notes.length;
  let done = 0;
  const step = () => onProgress?.({ done: ++done, total });
  onProgress?.({ done, total });

  // Tags: reuse the account's tag with the same name, create the missing ones
  const accountTags = new Map(
    (await tags.list()).map((tag) => [normalizeTagName(tag.name), tag.id]),
  );
  const tagIds = new Map<number, number>();
  const failedTagIds = new Set<number>();
  for (const tag of data.categories) {
    const key = normalizeTagName(tag.name);
    try {
      let serverId = accountTags.get(key);
      if (serverId === undefined) {
        serverId = await tags.create({
          name: tag.name.trim(),
          color: tag.color ?? TAG_COLORS[0],
        });
        accountTags.set(key, serverId);
      }
      tagIds.set(tag.id, serverId);
    } catch (error) {
      console.error(error);
      failedTagIds.add(tag.id);
    }
    step();
  }

  // Notes: one by one, removing each from this device once it is created
  const movedNoteIds = new Set<number>();
  let failed = failedTagIds.size;
  for (const note of getCreationOrder(data)) {
    try {
      if (note.categoryIds.some((id) => failedTagIds.has(id)))
        throw new Error("A tag of the note could not be moved");
      const id = await notes.create({
        title: note.title,
        content: note.content,
        tagIds: note.categoryIds.flatMap((tagId) => {
          const serverId = tagIds.get(tagId);
          return serverId === undefined ? [] : [serverId];
        }),
      });
      movedNoteIds.add(note.id);
      store.update((current) => ({
        data: {
          ...current,
          notes: current.notes.filter((item) => item.id !== note.id),
        },
        result: undefined,
      }));
      // The note exists now: favorite and trash are best effort
      if (note.favorite) await notes.setFavorite({ id, favorite: true });
      if (note.deletedAt !== undefined) await notes.remove([id]);
    } catch (error) {
      console.error(error);
      if (!movedNoteIds.has(note.id)) failed++;
    }
    step();
  }

  const remaining = getRemaining(data, movedNoteIds, failedTagIds);
  if (remaining) store.update(() => ({ data: remaining, result: undefined }));
  else store.clear();

  return {
    movedNotes: movedNoteIds.size,
    failed,
    remainingNotes: remaining?.notes.length ?? 0,
    remainingTags: remaining?.categories.length ?? 0,
  };
};
