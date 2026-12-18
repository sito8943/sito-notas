import { SKELETON_CARD_HEIGHTS, SKELETON_CARDS_PER_COLUMN } from "./constants";

/**
 * @param columns - columns of the notes grid at this width
 * @returns the card heights of each column (offset per column, so rows differ)
 */
export const getSkeletonColumns = (columns: number): number[][] =>
  Array.from({ length: columns }, (_column, column) =>
    Array.from(
      { length: SKELETON_CARDS_PER_COLUMN },
      (_card, card) =>
        SKELETON_CARD_HEIGHTS[
          (column * 2 + card) % SKELETON_CARD_HEIGHTS.length
        ],
    ),
  );
