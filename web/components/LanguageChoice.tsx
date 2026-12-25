/**
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed
 */
import { useState } from "react";
import { useApp } from "@/components/AppContext";
import { ApiError } from "@/lib/api";
import { chooseLanguage } from "@/lib/device-preferences";
import { errorText } from "@/lib/error-text";
import { isLocale, LOCALES } from "@/lib/locales";

/** Row of a menu with the languages of the working part. */
export function LanguageChoice() {
  const { locale, texts } = useApp();
  const [error, setError] = useState("");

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
            className="border-b border-transparent text-muted outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 aria-pressed:border-foreground aria-pressed:text-foreground pointer-coarse:py-2"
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
    </>
  );
}
