/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useState, useSyncExternalStore } from "react";
import { useApp } from "@/components/AppContext";
import { ApiError } from "@/lib/api";
import {
  chooseLanguage,
  chooseTheme,
  readTheme,
} from "@/lib/device-preferences";
import { errorText } from "@/lib/error-text";
import { isLocale, LOCALES } from "@/lib/locales";
import { THEMES } from "@/lib/themes";

/** Styles of a button that chooses a setting. */
const CHOICE =
  "border-b border-transparent text-muted outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 aria-pressed:border-foreground aria-pressed:text-foreground pointer-coarse:py-2";

/** Calls a listener when the colors of the document change. */
function subscribeToTheme(listener: () => void): () => void {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-colors"],
  });
  return () => observer.disconnect();
}

/** Rows of a menu with the languages and the colors of the working part. */
export function PreferenceChoice() {
  const { locale, texts } = useApp();
  const [error, setError] = useState("");
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => null);

  const setLanguage = async (language: string) => {
    if (!isLocale(language) || language === locale) {
      return;
    }
    try {
      await chooseLanguage(language);
    } catch (cause) {
      setError(errorText(texts, cause instanceof ApiError ? cause.code : ""));
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 px-3 py-1.5">
        <span className="mr-auto">{texts.languages}</span>
        {Object.keys(LOCALES).map((language) => (
          <button
            key={language}
            type="button"
            onClick={() => void setLanguage(language)}
            lang={language}
            aria-pressed={language === locale}
            className={CHOICE}
          >
            {language}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="px-3 text-xs text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-3 px-3 py-1.5">
        <span className="mr-auto">{texts.theme}</span>
        {THEMES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => chooseTheme(value)}
            aria-pressed={value === theme}
            className={CHOICE}
          >
            {texts.themes[value]}
          </button>
        ))}
      </div>
    </>
  );
}
