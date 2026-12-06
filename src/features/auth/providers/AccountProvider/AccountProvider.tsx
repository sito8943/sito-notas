import { AccountProvider as CoreAccountProvider } from "@sito/app-core/react";
import type { AccountProviderProps as CoreAccountProviderProps } from "@sito/app-core/react";

// providers
import { useAppApiClient } from "@/shared/providers/ApiClientProvider";

// utils
import { queryClient } from "@/shared/lib/queryClient";

// constants
import { GUEST_STORAGE_KEY, USER_STORAGE_KEY } from "@/features/auth/constants";

type AccountProviderProps = Pick<CoreAccountProviderProps, "children">;

const clearCache = () => queryClient.clear();

/**
 * Account Provider: signed-in user state, kept in sync with the session.
 * Guest mode is on: guest data stays in localStorage when the user signs in.
 * Every way out of the session (sign-out, failed refresh, other tab) and
 * every sign-in drops the cached queries so the next user never sees them.
 */
function AccountProvider({ children }: AccountProviderProps) {
  const appApiClient = useAppApiClient();

  return (
    <CoreAccountProvider
      client={appApiClient.User}
      userStorageKey={USER_STORAGE_KEY}
      guest={{ enabled: true, storageKey: GUEST_STORAGE_KEY }}
      onSignIn={clearCache}
      onSignOut={clearCache}
    >
      {children}
    </CoreAccountProvider>
  );
}

export default AccountProvider;
