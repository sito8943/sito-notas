import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { AppApiClient } from "@/app/api/AppApiClient";
import { ApiClientProvider } from "@/shared/providers/ApiClientProvider";

import { GUEST_STORAGE_KEY } from "@/features/auth/constants";

import { useAccount } from "./index";
import AccountProvider from "./AccountProvider";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ApiClientProvider client={new AppApiClient()}>
    <AccountProvider>{children}</AccountProvider>
  </ApiClientProvider>
);

describe("AccountProvider guest mode", () => {
  beforeEach(() => localStorage.clear());

  it("continues as guest with access and no user", () => {
    const { result } = renderHook(() => useAccount(), { wrapper });
    expect(result.current.hasAccess).toBe(false);

    act(() => result.current.continueAsGuest());

    expect(result.current).toMatchObject({ isGuest: true, hasAccess: true });
    expect(result.current.account.user).toBeUndefined();
    expect(localStorage.getItem(GUEST_STORAGE_KEY)).toBe("true");
  });

  it("leaves guest mode on sign-out", async () => {
    localStorage.setItem(GUEST_STORAGE_KEY, "true");
    const { result } = renderHook(() => useAccount(), { wrapper });
    expect(result.current.isGuest).toBe(true);

    await act(() => result.current.signOut());

    expect(result.current).toMatchObject({ isGuest: false, hasAccess: false });
    expect(localStorage.getItem(GUEST_STORAGE_KEY)).not.toBe("true");
  });
});
