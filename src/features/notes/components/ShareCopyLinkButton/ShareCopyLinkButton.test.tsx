import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ShareCopyLinkButton from "./ShareCopyLinkButton";

const toast = vi.fn();

vi.mock("@sito/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/ui")>()),
  useToast: () => toast,
}));
vi.mock("@/features/notes/hooks/useNoteLink", () => ({
  useNoteLink: () => ({ token: "abc", isLoading: false }),
}));

const setClipboard = (writeText: () => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });

describe("ShareCopyLinkButton", () => {
  beforeEach(() => {
    toast.mockClear();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("confirms with a success toast when the copy works", async () => {
    setClipboard(() => Promise.resolve());
    render(<ShareCopyLinkButton noteId={1} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith({
        message: "_pages:share.link.copied",
        color: "success",
      }),
    );
  });

  it("tells the user when the copy fails", async () => {
    setClipboard(() => Promise.reject(new Error("denied")));
    render(<ShareCopyLinkButton noteId={1} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith({
        message: "_pages:share.link.copyFailed",
        color: "error",
      }),
    );
  });
});
