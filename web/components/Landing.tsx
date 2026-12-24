/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Sheaf } from "@/components/Sheaf";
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
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        <LanguageSwitcher
          current={locale}
          label={texts.languages}
          paths={isSignedIn ? pagePaths(ABOUT_PATH) : LOCALES}
        />
        {!isSignedIn && (
          <a
            href={authPageUrl(locale, "/sign-in", path)}
            className={TEXT_BUTTON}
          >
            {texts.signIn}
          </a>
        )}
      </header>
      <main className="flex flex-1 flex-col justify-center gap-16 py-14">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="max-w-xl text-xl">{texts.lead}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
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
          <Sheaf
            className="order-first size-40 md:order-none md:size-72"
            label={texts.ornament}
            isAnimated
          />
        </section>
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {texts.features.map(({ title, text }) => (
            <li key={title} className="border-t border-line pt-4">
              <h2 className="text-xl">{title}</h2>
              <p className="mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
