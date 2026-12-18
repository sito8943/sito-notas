import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HttpError } from "@sito/app-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { withRequestId } from "@/shared/lib/http";

import Trash from "./Trash";

const listTrash = vi.fn();

vi.mock("@/features/notes/hooks/useNoteClient", () => ({
  useNoteClient: () => ({ listTrash }),
}));
vi.mock("@/features/auth", () => ({ useDataScope: () => 1 }));
vi.mock("@/features/privacy", () => ({ useTrackFeature: () => vi.fn() }));
vi.mock("@/shared/hooks", () => ({ useGoBack: () => vi.fn() }));
vi.mock("@sito/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/ui")>()),
  useToast: () => vi.fn(),
}));

const renderTrash = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter>
        <Trash />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("Trash load states", () => {
  beforeEach(() => vi.clearAllMocks());

  it("a failed load shows the error with Retry and its id, not 'empty'", async () => {
    listTrash.mockRejectedValue(
      withRequestId(new HttpError(500, "boom"), "req-42"),
    );
    renderTrash();

    expect(
      await screen.findByText("_accessibility:loadError.trashFailed"),
    ).toBeTruthy();
    expect(screen.queryByText("_pages:trash.emptyState")).toBeNull();
    expect(screen.getByText(/req-42/)).toBeTruthy();

    listTrash.mockResolvedValue([]);
    fireEvent.click(screen.getByText("_accessibility:loadError.retry"));

    await waitFor(() =>
      expect(screen.getByText("_pages:trash.emptyState")).toBeTruthy(),
    );
  });

  it("an empty answer shows the empty state", async () => {
    listTrash.mockResolvedValue([]);
    renderTrash();

    expect(await screen.findByText("_pages:trash.emptyState")).toBeTruthy();
    expect(
      screen.queryByText("_accessibility:loadError.trashFailed"),
    ).toBeNull();
  });
});
