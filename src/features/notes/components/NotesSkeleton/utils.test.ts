import { describe, expect, it } from "vitest";

import { getSkeletonColumns } from "./utils";

describe("getSkeletonColumns", () => {
  it("makes one list of card heights per grid column", () => {
    const columns = getSkeletonColumns(3);
    expect(columns).toHaveLength(3);
    expect(columns.every((heights) => heights.length > 0)).toBe(true);
  });

  it("varies heights between neighbouring columns", () => {
    const [first, second] = getSkeletonColumns(2);
    expect(first).not.toEqual(second);
  });
});
