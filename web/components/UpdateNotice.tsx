/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker
 */
"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locales";
import {
  activate,
  saveOfflineLanguage,
  watchServiceWorker,
} from "@/lib/service-worker";
import { UI_NOTICE, UI_SECONDARY } from "@/lib/ui";

/** Properties of the message about a new version. */
interface UpdateNoticeProps {
  locale: Locale;
  text: string;
  action: string;
}

/** Runs the service worker and shows a button when its new version is ready. */
export function UpdateNotice({ locale, text, action }: UpdateNoticeProps) {
  const [worker, setWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => watchServiceWorker(setWorker), []);
  useEffect(() => {
    if ("caches" in window) {
      saveOfflineLanguage(locale).catch(() => {});
    }
  }, [locale]);

  if (!worker) {
    return null;
  }
  return (
    <div role="status" className={`z-20 ${UI_NOTICE}`}>
      {text}
      <button
        type="button"
        onClick={() => activate(worker)}
        className={UI_SECONDARY}
      >
        {action}
      </button>
    </div>
  );
}
