/**
 * @see https://react.dev/reference/react/createContext
 */
"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { Locale } from "@/lib/locales";
import type { WorkspaceTexts } from "@/lib/messages";
import type { Account } from "@/lib/types";

/** Values that all screens of the working part need. */
export interface AppValues {
  locale: Locale;
  texts: WorkspaceTexts;
  account: Account;
}

const AppContext = createContext<AppValues | null>(null);

/** Gives the language and the user to the components inside. */
export function AppProvider({
  value,
  children,
}: {
  value: AppValues;
  children: ReactNode;
}) {
  return <AppContext value={value}>{children}</AppContext>;
}

/** Returns the language and the user of the working part. */
export function useApp(): AppValues {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error("The component is outside of the working part");
  }
  return value;
}
