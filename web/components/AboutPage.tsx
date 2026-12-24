import { Landing } from "@/components/Landing";
import type { Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Page about the product for every visitor. The home page shows the tasks after the sign-in. */
export async function AboutPage({ locale }: { locale: Locale }) {
  return <Landing locale={locale} isSignedIn={Boolean(await getSession())} />;
}
