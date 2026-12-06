import { createI18n } from "@sito/app-core";
import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { namespaces } from "@/lang/nameSpaces";
import { FALLBACK_LANGUAGE, Language } from "@/lang/constants";

// resources
// es
import esAccessibility from "@/lang/es/_accessibility.json";
import esPages from "@/lang/es/_pages.json";
// en
import enAccessibility from "@/lang/en/_accessibility.json";
import enPages from "@/lang/en/_pages.json";

// No `detection` option: the detector keeps its defaults and `i18nextLng`.
// Also keeps `<html lang>` in sync with the language.
export default createI18n({
  i18n,
  use: [LanguageDetector, initReactI18next],
  resources: {
    en: {
      _accessibility: enAccessibility,
      _pages: enPages,
    },
    es: {
      _accessibility: esAccessibility,
      _pages: esPages,
    },
  },
  namespaces,
  defaultNS: "_pages",
  fallbackLng: FALLBACK_LANGUAGE,
  supportedLngs: Object.values(Language),
});
