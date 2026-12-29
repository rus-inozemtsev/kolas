"use client";

import { useEffect } from "react";
import { startAnalytics } from "@/lib/analytics";

/** Counts the visits of the site and the downloads of the apps. */
export function Analytics() {
  useEffect(startAnalytics, []);
  return null;
}
