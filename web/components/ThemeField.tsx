/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";
import { useApp } from "@/components/AppContext";
import { chooseTheme, readTheme } from "@/lib/device-preferences";
import { THEMES } from "@/lib/themes";

/** Calls a listener when the colors of the document change. */
function subscribeToTheme(listener: () => void): () => void {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-colors"],
  });
  return () => observer.disconnect();
}

/** Section of the settings with the colors of the working part. */
export function ThemeField() {
  const { texts } = useApp();
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => null);
  return (
    <section>
      <h3>{texts.theme}</h3>
      <div
        role="group"
        aria-label={texts.theme}
        className="flex flex-wrap gap-1"
      >
        {THEMES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => chooseTheme(value)}
            aria-pressed={value === theme}
            className={`ui-button ui-button-quiet ${value === theme ? "ui-selected" : ""}`}
          >
            {texts.themes[value]}
          </button>
        ))}
      </div>
    </section>
  );
}
