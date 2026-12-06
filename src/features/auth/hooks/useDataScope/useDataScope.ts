import { useAccount } from "@sito/app-core/react";

import type { DataScope } from "@/shared/lib/query";

/**
 * @returns the signed-in user id, "guest" in guest mode, or undefined when signed out
 */
function useDataScope(): DataScope | undefined {
  const { account, isGuest } = useAccount();
  if (isGuest) return "guest";
  return account.user?.id;
}

export default useDataScope;
