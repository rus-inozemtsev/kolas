import { Landing } from "@/components/Landing";
import type { Locale } from "@/lib/locales";

/** Home page. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <div lang={locale}>
      <Landing locale={locale} />
    </div>
  );
}
