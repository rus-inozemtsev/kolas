/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { ExampleBoard } from "@/components/ExampleBoard";
import { Footer } from "@/components/Footer";
import { Illustration } from "@/components/Illustration";
import { Sheaf } from "@/components/Sheaf";
import { SiteHeader } from "@/components/SiteHeader";
import { DOWNLOAD_URL } from "@/lib/download";
import { authPageUrl } from "@/lib/env";
import { ABOUT_PATH, LOCALES, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
  isSignedIn?: boolean;
}

/** Page about the product. A signed-in visitor gets links to the tasks instead of the sign-in. */
export function Landing({ locale, isSignedIn }: LandingProps) {
  const texts = messages[locale];
  const path = LOCALES[locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col px-gutter py-6">
      <SiteHeader
        locale={locale}
        paths={isSignedIn ? pagePaths(ABOUT_PATH) : LOCALES}
      />
      <main className="flex flex-1 flex-col justify-center gap-16 py-16">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-4">
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="max-w-xl text-xl">{texts.lead}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={isSignedIn ? path : authPageUrl(locale, "/sign-up", path)}
                className={PRIMARY_BUTTON}
              >
                {isSignedIn ? texts.open : texts.start}
              </a>
              <a
                href={DOWNLOAD_URL}
                className={`hidden sm:inline ${TEXT_BUTTON}`}
              >
                {texts.download}
              </a>
            </div>
          </div>
          <div className="order-first size-40 rounded-[2rem] bg-brand-tile p-4 text-brand-stitch md:order-none md:size-72 md:rounded-[3rem] md:p-7">
            <Sheaf className="size-full" label={texts.ornament} isAnimated />
          </div>
        </section>
        <div
          aria-hidden
          className="flex h-88 gap-3 overflow-hidden rounded-3xl bg-stone-200/70 p-4 text-sm [mask-image:linear-gradient(black_70%,transparent)] max-md:h-72 max-md:*:min-w-60"
        >
          <ExampleBoard locale={locale} columnClassName="h-96" />
        </div>
        <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {texts.features.slice(0, 4).map(({ illustration, title, text }) => (
            <li key={illustration}>
              <Illustration name={illustration} className="size-16" />
              <h2 className="mt-4 text-xl">{title}</h2>
              <p className="mt-1 text-base text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <ul className="grid gap-x-12 gap-y-10 border-t border-stone-300 pt-16 md:grid-cols-2">
          {texts.features.slice(4).map(({ illustration, title, text }) => (
            <li key={illustration} className="flex items-start gap-6">
              <Illustration name={illustration} className="size-26 shrink-0" />
              <div>
                <h2 className="text-xl">{title}</h2>
                <p className="mt-1">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
