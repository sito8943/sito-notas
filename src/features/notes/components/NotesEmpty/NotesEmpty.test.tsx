import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import NotesEmpty from "./NotesEmpty";
import { getNotesEmptyKind } from "./utils";

const track = vi.fn();

vi.mock("@/features/privacy", () => ({
  useTrackFeature: () => track,
}));

const base = { query: "", onAdd: vi.fn(), onClear: vi.fn(), isAdding: false };

describe("NotesEmpty", () => {
  beforeEach(() => vi.clearAllMocks());

  it("first use: one New note button that adds and is counted", () => {
    const onAdd = vi.fn();
    render(<NotesEmpty {...base} kind="firstUse" onAdd={onAdd} />);

    fireEvent.click(screen.getByText("_pages:home.empty.add"));

    expect(onAdd).toHaveBeenCalledOnce();
    expect(track).toHaveBeenCalledWith("notes.add_from_empty");
  });

  it("no results: clear button clears and is counted", () => {
    const onClear = vi.fn();
    render(
      <NotesEmpty {...base} kind="noResults" query="milk" onClear={onClear} />,
    );

    fireEvent.click(screen.getByText("_pages:home.empty.clear"));

    expect(onClear).toHaveBeenCalledOnce();
    expect(track).toHaveBeenCalledWith("notes.clear_search");
  });
});

describe("getNotesEmptyKind", () => {
  const input = {
    total: 3,
    visible: 0,
    query: "",
    favoritesOnly: false,
    categoryId: null,
  };

  it("knows nothing while loading or after an error", () => {
    expect(getNotesEmptyKind({ ...input, total: undefined })).toBeNull();
  });

  it("zero notes is first use, even with filters on", () => {
    expect(getNotesEmptyKind({ ...input, total: 0 })).toBe("firstUse");
  });

  it("a query with no match is no results", () => {
    expect(getNotesEmptyKind({ ...input, query: " milk " })).toBe("noResults");
  });

  it("empty favorites and tag filters", () => {
    expect(getNotesEmptyKind({ ...input, favoritesOnly: true })).toBe(
      "noFavorites",
    );
    expect(getNotesEmptyKind({ ...input, categoryId: 2 })).toBe("noTagged");
  });

  it("shows nothing when there are notes to show", () => {
    expect(getNotesEmptyKind({ ...input, visible: 2 })).toBeNull();
  });
});
