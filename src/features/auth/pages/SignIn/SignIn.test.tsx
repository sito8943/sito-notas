import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppRoute } from "@/shared/routes";

import SignIn from "./SignIn";

const continueAsGuest = vi.fn();
const track = vi.fn();

vi.mock("@/features/auth/providers/AccountProvider", () => ({
  useAccount: () => ({ signIn: vi.fn(), continueAsGuest }),
}));
vi.mock("@/features/privacy", () => ({
  useTrackFeature: () => track,
}));
vi.mock("@sito/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/ui")>()),
  useToast: () => vi.fn(),
}));

describe("SignIn guest button", () => {
  beforeEach(() => vi.clearAllMocks());

  it("starts guest mode, counts it and goes home", () => {
    render(
      <MemoryRouter initialEntries={[AppRoute.Auth]}>
        <Routes>
          <Route path={AppRoute.Auth} element={<SignIn />} />
          <Route path={AppRoute.Home} element={<p>home</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText("_pages:auth.signIn.guest"));

    expect(continueAsGuest).toHaveBeenCalledOnce();
    expect(track).toHaveBeenCalledWith("auth.continue_as_guest");
    expect(screen.getByText("home")).toBeTruthy();
  });
});
