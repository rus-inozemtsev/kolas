import { OfflineWorkspace } from "@/components/OfflineWorkspace";
import { DEFAULT_LOCALE, isLocale } from "@/lib/locales";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ locale: string }>;
}

/** Page that the service worker opens at any address of the working part without a connection. */
export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  return (
    <OfflineWorkspace locale={isLocale(locale) ? locale : DEFAULT_LOCALE} />
  );
}
