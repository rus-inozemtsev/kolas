/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Sheaf } from "@/components/Sheaf";
import { WaitlistForm } from "@/components/WaitlistForm";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Page for visitors who are not signed in. */
export function Landing({ locale }: { locale: Locale }) {
  const texts = messages[locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto">
          <Brand />
        </span>
        <LanguageSwitcher current={locale} label={texts.languages} />
      </header>
      <main className="flex flex-1 flex-col justify-center gap-16 py-14">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="max-w-xl text-xl">{texts.lead}</p>
            <WaitlistForm locale={locale} texts={texts.waitlist} />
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
      <footer className="text-base text-muted">
        <a href="https://plotno.by" className="hover:text-foreground">
          plotno.by
        </a>
      </footer>
    </div>
  );
}
