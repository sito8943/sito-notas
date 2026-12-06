import { ThemeProvider as CoreThemeProvider } from "@sito/app-core/react";
import type { ReactNode } from "react";

import { DEFAULT_THEME_MODE, THEME_STORAGE_KEY } from "./constants";

/**
 * Theme Provider: dark by default, `dark` class on `<html>`, choice stored
 * in localStorage
 */
function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <CoreThemeProvider
      attribute="class"
      defaultMode={DEFAULT_THEME_MODE}
      storageKey={THEME_STORAGE_KEY}
    >
      {children}
    </CoreThemeProvider>
  );
}

export default ThemeProvider;
