import { Sheaf } from "@/components/Sheaf";
import { StudioLink } from "@/components/StudioLink";
import type { Locale } from "@/lib/locales";

/** Mark and name of the product with a link to the studio. */
export function Brand({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-3 sm:gap-4">
      <span className="inline-flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight">
        <Sheaf className="size-8" />
        kolas
      </span>
      <StudioLink locale={locale} />
    </span>
  );
}
