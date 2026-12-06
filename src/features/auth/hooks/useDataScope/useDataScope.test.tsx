import { renderHook } from "@testing-library/react";
import { AccountProvider } from "@sito/app-core/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import useDataScope from "./useDataScope";

const client = {
  hasSession: () => false,
  onSessionChange: () => () => undefined,
  getSession: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
};

const renderScope = (
  initialAccount: Parameters<typeof AccountProvider>[0]["initialAccount"],
) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AccountProvider
      client={client}
      userStorageKey="test_user"
      guest={{ enabled: true, storageKey: "test_guest" }}
      initialAccount={initialAccount}
    >
      {children}
    </AccountProvider>
  );
  return renderHook(() => useDataScope(), { wrapper }).result.current;
};

describe("useDataScope", () => {
  it("is undefined when signed out", () => {
    expect(renderScope({})).toBeUndefined();
  });

  it("is guest in guest mode", () => {
    expect(renderScope({ guest: true })).toBe("guest");
  });

  it("is the user id when signed in", () => {
    expect(
      renderScope({ user: { id: 7, username: "a", email: "a@a.a" } as never }),
    ).toBe(7);
  });
});
