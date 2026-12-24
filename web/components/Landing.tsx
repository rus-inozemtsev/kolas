/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { DemoBoard } from "@/components/DemoBoard";
import { Field } from "@/components/Field";
import { Footer } from "@/components/Footer";
import { Illustration } from "@/components/Illustration";
import { SiteHeader } from "@/components/SiteHeader";
import { DOWNLOAD_URL } from "@/lib/download";
import { authPageUrl } from "@/lib/env";
import { ABOUT_PATH, LOCALES, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Number of the advantages that all products share. They come first. */
const COMMON_COUNT = 4;

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
  isSignedIn?: boolean;
}

/** Page about the product. A signed-in visitor gets links to the tasks instead of the sign-in. */
export function Landing({ locale, isSignedIn }: LandingProps) {
  const texts = messages[locale];
  const path = LOCALES[locale];
  const [main, ...others] = texts.features.slice(COMMON_COUNT);
  return (
    <div className="overflow-x-clip">
      <div className="mx-auto flex min-h-svh w-full max-w-page flex-col px-gutter py-6">
        <SiteHeader
          locale={locale}
          paths={isSignedIn ? pagePaths(ABOUT_PATH) : LOCALES}
        />
        <main className="flex flex-1 flex-col justify-center gap-16 py-16">
          <section className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div className="flex flex-col items-start gap-4">
              <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
                {texts.headline}
              </h1>
              <p className="max-w-xl text-xl">{texts.lead}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={
                    isSignedIn ? path : authPageUrl(locale, "/sign-up", path)
                  }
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
            <Field
              label={texts.picture}
              className="w-67.5 shrink-0 lg:w-108 xl:-mr-20"
            />
          </section>
          <DemoBoard locale={locale} />
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-[19fr_22fr_22fr_23fr]">
            {texts.features
              .slice(0, COMMON_COUNT)
              .map(({ illustration, title, text }) => (
                <li key={illustration}>
                  <Illustration name={illustration} className="size-16" />
                  <h2 className="mt-4 text-lg">{title}</h2>
                  <p className="mt-1 text-base text-pretty text-muted">
                    {text}
                  </p>
                </li>
              ))}
          </ul>
          <div className="grid gap-x-10 gap-y-12 border-t border-brand-line pt-16 lg:grid-cols-[19fr_22fr_22fr_23fr]">
            <div className="lg:col-span-2 lg:pr-10">
              <Illustration name={main.illustration} className="size-26" />
              <h2 className="mt-6 text-3xl">{main.title}</h2>
              <p className="mt-2 max-w-md text-xl">{main.text}</p>
            </div>
            <ul className="flex flex-col gap-8 lg:col-span-2">
              {others.map(({ illustration, title, text }) => (
                <li key={illustration} className="flex items-start gap-6">
                  <Illustration
                    name={illustration}
                    className="size-18 shrink-0"
                  />
                  <div>
                    <h2 className="text-xl">{title}</h2>
                    <p className="mt-1 text-pretty">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </main>
        <Footer locale={locale} />
      </div>
    </div>
  );
}
