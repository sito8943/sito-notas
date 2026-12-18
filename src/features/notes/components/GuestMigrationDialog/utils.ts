import type { TFunction } from "i18next";

/**
 * @param t - translate function
 * @param notes - how many notes
 * @param tags - how many tags
 * @returns "2 notes and 1 tag", leaving out a kind with none
 */
export const getItemsText = (
  t: TFunction,
  notes: number,
  tags: number,
): string => {
  const notesText = t("_pages:guestMigration.notes", { count: notes });
  const tagsText = t("_pages:guestMigration.tags", { count: tags });
  if (tags === 0) return notesText;
  if (notes === 0) return tagsText;
  return t("_pages:guestMigration.both", { notes: notesText, tags: tagsText });
};
