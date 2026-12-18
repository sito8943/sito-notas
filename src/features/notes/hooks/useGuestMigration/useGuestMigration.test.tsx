import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GUEST_DATA_STORAGE_KEY } from "@/features/notes/services";

import { GUEST_MIGRATION_DISMISSED_KEY } from "./constants";
import useGuestMigration from "./useGuestMigration";

const track = vi.fn();
const account = { account: { user: { id: 1 } as unknown }, isGuest: false };
const notes = {
  create: vi.fn(() => Promise.resolve(1)),
  setFavorite: vi.fn(),
  remove: vi.fn(),
};
const tags = {
  list: vi.fn(() => Promise.resolve([])),
  create: vi.fn(() => Promise.resolve(2)),
};

vi.mock("@/features/auth", () => ({ useAccount: () => account }));
vi.mock("@/features/privacy", () => ({ useTrackFeature: () => track }));
vi.mock("@/features/notes/hooks/useNoteClient", () => ({
  useNoteClient: () => notes,
}));
vi.mock("@/features/notes/hooks/useCategoryClient", () => ({
  useCategoryClient: () => tags,
}));

const guestData = (noteCount: number, tagCount = 0) =>
  JSON.stringify({
    notes: Array.from({ length: noteCount }, (_, i) => ({
      id: i + 1,
      title: "t",
      content: "c",
      categoryIds: [],
      favorite: false,
      createdAt: 1,
      updatedAt: 1,
    })),
    categories: Array.from({ length: tagCount }, (_, i) => ({
      id: i + 1,
      name: `tag${i}`,
    })),
  });

describe("useGuestMigration", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
    account.isGuest = false;
  });

  it("stays closed when there is no guest data", () => {
    const { result } = renderHook(() => useGuestMigration());
    expect(result.current.open).toBe(false);
  });

  it("stays closed for a guest", () => {
    localStorage.setItem(GUEST_DATA_STORAGE_KEY, guestData(2));
    account.isGuest = true;
    const { result } = renderHook(() => useGuestMigration());
    expect(result.current.open).toBe(false);
  });

  it("asks with the counts when guest data exists", async () => {
    localStorage.setItem(GUEST_DATA_STORAGE_KEY, guestData(2, 1));
    const { result } = renderHook(() => useGuestMigration());
    await waitFor(() => expect(result.current.open).toBe(true));
    expect(result.current).toMatchObject({ notes: 2, tags: 1 });
  });

  it("keep leaves the data untouched and does not ask again this session", async () => {
    const raw = guestData(2, 1);
    localStorage.setItem(GUEST_DATA_STORAGE_KEY, raw);
    const first = renderHook(() => useGuestMigration());
    await waitFor(() => expect(first.result.current.open).toBe(true));
    act(() => first.result.current.keep());
    expect(first.result.current.open).toBe(false);
    expect(localStorage.getItem(GUEST_DATA_STORAGE_KEY)).toBe(raw);
    expect(sessionStorage.getItem(GUEST_MIGRATION_DISMISSED_KEY)).toBe("1");
    expect(track).toHaveBeenCalledWith("auth.guest_migrate_keep");
    expect(notes.create).not.toHaveBeenCalled();

    const second = renderHook(() => useGuestMigration());
    expect(second.result.current.open).toBe(false);
  });

  it("migrate moves everything, clears storage and closes", async () => {
    localStorage.setItem(GUEST_DATA_STORAGE_KEY, guestData(2, 1));
    const { result } = renderHook(() => useGuestMigration());
    await waitFor(() => expect(result.current.open).toBe(true));
    act(() => result.current.migrate());
    await waitFor(() => expect(result.current.open).toBe(false));
    expect(notes.create).toHaveBeenCalledTimes(2);
    expect(tags.create).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(GUEST_DATA_STORAGE_KEY)).toBeNull();
    expect(track).toHaveBeenCalledWith("auth.guest_migrate_accept");
  });

  it("on partial failure shows the failed count and retry moves the rest", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    localStorage.setItem(GUEST_DATA_STORAGE_KEY, guestData(2));
    notes.create.mockRejectedValueOnce(new Error("boom"));
    const { result } = renderHook(() => useGuestMigration());
    await waitFor(() => expect(result.current.open).toBe(true));
    act(() => result.current.migrate());
    await waitFor(() => expect(result.current.phase).toBe("failed"));
    expect(result.current.failed).toBe(1);
    expect(result.current.notes).toBe(1);

    act(() => result.current.migrate());
    await waitFor(() => expect(result.current.open).toBe(false));
    expect(notes.create).toHaveBeenCalledTimes(3);
    expect(track).toHaveBeenCalledWith("auth.guest_migrate_retry");
  });
});
