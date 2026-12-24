import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import type { Locale } from "@/lib/locales";

/** Header of the screens of the working part that belong to no team. */
export function AppHeader({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <header className="flex h-bar shrink-0 items-center justify-between gap-4">
      <Brand locale={locale} />
      {children}
    </header>
  );
}
