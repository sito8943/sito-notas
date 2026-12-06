// @sito/app-core
import { ConsentGatedUsageProvider } from "@sito/app-core/usage";

// config
import config from "@/shared/config";

import {
  FEATURE_USAGE_APP,
  NOTES_FEATURES,
} from "@/features/privacy/constants";
import { useConsent } from "@/features/privacy/providers/ConsentProvider";

import type { FeatureUsageProviderProps } from "./types";

const USAGE_CONFIG = {
  app: FEATURE_USAGE_APP,
  key: config.usage.key,
  endpoint: config.usage.url,
  features: NOTES_FEATURES,
};

/**
 * Anonymous feature usage (sito-feature-usage): counts which screens are
 * used, never who uses them. Off without VITE_USAGE_URL, and until the user
 * accepts it in the privacy notice.
 */
function FeatureUsageProvider({ children }: FeatureUsageProviderProps) {
  const { analytics } = useConsent();

  return (
    <ConsentGatedUsageProvider
      allowed={analytics === true}
      config={USAGE_CONFIG}
    >
      {children}
    </ConsentGatedUsageProvider>
  );
}

export default FeatureUsageProvider;
