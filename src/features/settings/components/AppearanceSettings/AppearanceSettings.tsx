import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// components
import { Select } from "@/shared/components/molecules/Select";

// providers
import { ThemeMode, useTheme } from "@/shared/providers/ThemeProvider";

// features
import { SettingsSection } from "@/features/settings/components/SettingsSection";

const THEME_MODE_ORDER = [
  ThemeMode.Dark,
  ThemeMode.Light,
  ThemeMode.System,
] as const;

/** Appearance section: light, dark or the device theme */
function AppearanceSettings() {
  const { t } = useTranslation();
  const { mode, setMode } = useTheme();

  const options = useMemo(
    () =>
      THEME_MODE_ORDER.map((value) => ({
        value,
        label: t(`_pages:settings.sections.appearance.values.${value}`),
      })),
    [t],
  );

  return (
    <SettingsSection
      title={t("_pages:settings.sections.appearance.title")}
      helper={t("_pages:settings.sections.appearance.helper")}
    >
      <Select
        value={mode}
        options={options}
        label={t("_pages:settings.sections.appearance.label")}
        onChange={setMode}
      />
    </SettingsSection>
  );
}

export default AppearanceSettings;
