/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event
 */
import { DEFAULT_LOCALE, isLocale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { UI_PRIMARY } from "@/lib/ui";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ locale: string }>;
}

/** Script that opens the requested page when the connection returns. */
const RETRY_SCRIPT = `addEventListener("online", () => location.reload());`;

/** Page that the service worker opens at any address of the working part without a connection. */
export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  const { app: texts } = messages[isLocale(locale) ? locale : DEFAULT_LOCALE];
  return (
    <main className="mx-auto flex min-h-(--app-height) max-w-md flex-col items-start justify-center gap-6 px-6 text-sm">
      <script dangerouslySetInnerHTML={{ __html: RETRY_SCRIPT }} />
      <h1 className="text-3xl">{texts.noConnection}</h1>
      <p className="text-muted">{texts.noConnectionText}</p>
      <a href="" className={UI_PRIMARY}>
        {texts.retry}
      </a>
    </main>
  );
}
