import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { queryClient } from "@/shared/lib/queryClient";
import { getNoteDetailKey } from "@/features/notes/constants";

import useNoteEditor from "./useNoteEditor";

const toast = vi.fn();
const getById = vi.fn();
const update = vi.fn();

vi.mock("@sito/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/ui")>()),
  useToast: () => toast,
}));
vi.mock("@/features/notes/hooks/useNoteClient", () => ({
  useNoteClient: () => ({ getById, update }),
}));
vi.mock("@/features/auth", () => ({ useDataScope: () => 1 }));

const note = {
  id: 7,
  title: "Old",
  content: "old",
  updatedAt: 1,
  categories: [],
  favorite: false,
};

describe("useNoteEditor flush on close", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    getById.mockResolvedValue(note);
  });

  it("a failed save on close tells the user and keeps what was typed", async () => {
    update.mockRejectedValue(new Error("offline"));
    const { result, unmount } = renderHook(() => useNoteEditor(7), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      ),
    });
    await waitFor(() => expect(result.current.note).toBeTruthy());

    act(() => result.current.setTitle("Typed title"));
    unmount();

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith({
        message: "_pages:note.flushFailed",
        color: "error",
      }),
    );
    expect(
      queryClient.getQueryData<typeof note>(getNoteDetailKey(1, 7))?.title,
    ).toBe("Typed title");
  });
});
