import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Notes from "./Notes";

const cacheState = {
  cache: undefined as unknown[] | undefined,
  isLoading: false,
  isError: false,
  error: null as Error | null,
  retry: vi.fn(),
  isSyncing: false,
};

vi.mock("@/features/notes/providers/CacheProvider", () => ({
  useCache: () => cacheState,
}));
vi.mock("@/features/notes/providers/SearchProvider", () => ({
  useSearch: () => ({
    searchFunction: () => true,
    searchValue: "",
    setSearchValue: vi.fn(),
    favoritesOnly: false,
    categoryId: null,
  }),
}));
vi.mock("@/features/auth", () => ({ useAccount: () => ({ isGuest: true }) }));
vi.mock("@/features/privacy", () => ({ useTrackFeature: () => vi.fn() }));
vi.mock("@/features/notes/hooks/useAddNote", () => ({
  ADD_NOTE_MUTATION_KEY: ["add"],
  useAddNote: () => ({ mutate: vi.fn() }),
}));
vi.mock("@/features/notes/hooks/useRemoveNote", () => ({
  useRemoveNote: () => ({ isPending: false, mutate: vi.fn() }),
}));
vi.mock("@/features/notes/hooks/useReorderNotes", () => ({
  mergeVisibleOrder: vi.fn(),
  moveId: vi.fn(),
  useReorderNotes: () => ({ isPending: false, mutate: vi.fn() }),
}));
vi.mock("@/features/notes/hooks/useNewNoteShortcut", () => ({
  NEW_NOTE_ARIA_SHORTCUT: "",
}));
vi.mock("@/features/notes/components/NotesGrid", () => ({
  NotesGrid: () => <div data-testid="grid" />,
}));
vi.mock("@/features/notes/components/NoteContextMenu", () => ({
  NoteContextMenu: () => null,
}));
vi.mock("@/features/notes/components/NoteTagsDialog", () => ({
  NoteTagsDialog: () => null,
}));
vi.mock("@/features/notes/components/ShareNoteDialog", () => ({
  ShareNoteDialog: () => null,
}));
vi.mock("@/features/notes/components/RemoveNoteDialog", () => ({
  RemoveNoteDialog: () => null,
}));
vi.mock("@/shared/hooks", () => ({ useMediaColumns: () => 2 }));
vi.mock("@/shared/components/atoms/FAB", () => ({ FAB: () => null }));

const renderNotes = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Notes />
    </QueryClientProvider>,
  );

const spinner = (container: HTMLElement) =>
  container.querySelector(".notes-spinner");

describe("Notes states", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(cacheState, {
      cache: undefined,
      isLoading: false,
      isError: false,
      error: null,
      isSyncing: false,
    });
  });
  afterEach(() => vi.useRealTimers());

  it("a fast load never shows the spinner", () => {
    cacheState.isLoading = true;
    const { container, rerender } = renderNotes();
    act(() => void vi.advanceTimersByTime(300));
    expect(spinner(container)?.classList.contains("visible")).toBe(false);

    cacheState.isLoading = false;
    cacheState.cache = [];
    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <Notes />
      </QueryClientProvider>,
    );
    act(() => void vi.advanceTimersByTime(1000));
    expect(spinner(container)?.classList.contains("visible")).toBe(false);
  });

  it("a slow load shows the spinner after 500 ms", () => {
    cacheState.isLoading = true;
    const { container } = renderNotes();
    act(() => void vi.advanceTimersByTime(600));
    expect(spinner(container)?.classList.contains("visible")).toBe(true);
  });

  it("a failed load shows the error, not the empty state", () => {
    cacheState.isError = true;
    const { container, queryByText } = renderNotes();
    expect(queryByText("_accessibility:loadError.notesFailed")).toBeTruthy();
    expect(queryByText("_pages:home.empty.title")).toBeNull();
    expect(container.querySelector("[data-testid=grid]")).toBeNull();
  });

  it("a failed refresh keeps the saved notes and warns", () => {
    cacheState.isError = true;
    cacheState.cache = [];
    const { queryByText } = renderNotes();
    expect(queryByText("_accessibility:loadError.cachedNotes")).toBeTruthy();
  });

  it("a refetch fades the notes and never goes back to the skeleton", () => {
    cacheState.cache = [];
    cacheState.isSyncing = true;
    const { container } = renderNotes();
    const content = () => container.querySelector(".notes-content");

    expect(content()?.hasAttribute("data-refreshing")).toBe(false);
    act(() => void vi.advanceTimersByTime(600));
    expect(content()?.hasAttribute("data-refreshing")).toBe(true);
    expect(container.querySelector(".notes-skeletons")).toBeNull();
  });

  it("a failed refresh leaves a persistent marker", () => {
    cacheState.isError = true;
    cacheState.cache = [];
    const { getByLabelText } = renderNotes();
    expect(getByLabelText("_accessibility:loadError.syncFailed")).toBeTruthy();
  });
});
