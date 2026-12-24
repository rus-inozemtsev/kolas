/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { Sheaf } from "@/components/Sheaf";
import { StudioLink } from "@/components/StudioLink";
import { LOCALES, type Locale } from "@/lib/locales";

/** Mark and name of the product with links to the home page and to the studio. */
export function Brand({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Link
        href={LOCALES[locale]}
        className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight"
      >
        <Sheaf className="size-8 text-brand-text app-dark:text-foreground" />
        Kolas
      </Link>
      <StudioLink locale={locale} />
    </span>
  );
}
