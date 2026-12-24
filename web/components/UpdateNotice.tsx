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
import { NOTICE_PLACE } from "@/lib/ui";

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
    <div role="status" className={`ui-notice z-20 ${NOTICE_PLACE}`}>
      {text}
      <button
        type="button"
        onClick={() => activate(worker)}
        className="ui-button ui-button-secondary"
      >
        {action}
      </button>
    </div>
  );
}
