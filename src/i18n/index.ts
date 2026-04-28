/**
 * i18n module — bilingual (EN / ZH) translation layer
 */

import { en, type TranslationKey } from "./en.js";
import { zh } from "./zh.js";

export type { TranslationKey } from "./en.js";

type Locale = "en" | "zh";

const locales: Record<Locale, Record<TranslationKey, string>> = {
  en,
  zh,
};

let currentLocale: Locale = "en";

/**
 * Initialize the i18n system.
 * Detects the best language from navigator or stored preference.
 */
export function initI18n(): Locale {
  // Try stored preference first
  try {
    const stored = localStorage.getItem("openclaw-desktop.locale");
    if (stored === "en" || stored === "zh") {
      currentLocale = stored;
      return currentLocale;
    }
  } catch {
    // no localStorage (shouldn't happen in renderer, but be safe)
  }

  // Fall back to browser locale
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith("zh")) {
    currentLocale = "zh";
  } else {
    currentLocale = "en";
  }

  return currentLocale;
}

/**
 * Get a translated string.
 * Falls back to English if the key is missing in the current locale.
 */
export function t(key: TranslationKey): string {
  return locales[currentLocale]?.[key] ?? locales.en[key] ?? key;
}

/**
 * Set the active locale.
 */
export function setLocale(locale: Locale): void {
  currentLocale = locale;
  try {
    localStorage.setItem("openclaw-desktop.locale", locale);
  } catch {
    // ignore
  }
  // Update document language
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
}

/**
 * Get the current locale.
 */
export function getLocale(): Locale {
  return currentLocale;
}

/**
 * Get all available locales.
 */
export function getAvailableLocales(): { code: Locale; name: string }[] {
  return [
    { code: "en", name: "English" },
    { code: "zh", name: "中文" },
  ];
}
