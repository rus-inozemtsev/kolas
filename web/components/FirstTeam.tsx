/**
 * @see https://tailwindcss.com/docs/responsive-design
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { Brand } from "@/components/Brand";
import { StatusIcon } from "@/components/StatusIcon";
import { TeamForm } from "@/components/TeamForm";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { STATUSES } from "@/lib/types";
import { UI_SECONDARY } from "@/lib/ui";

/** Properties of the screen of the first team. */
interface FirstTeamProps {
  locale: Locale;
  onCreate: (name: string) => Promise<void>;
  /** Menu of the account. */
  children: ReactNode;
}

/** Screen of a user without teams: the form of a new team next to an example of a board. */
export function FirstTeam({ locale, onCreate, children }: FirstTeamProps) {
  const { app: texts, download } = messages[locale];
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[minmax(28rem,2fr)_3fr]">
      <div className="flex flex-col px-6 pb-8 sm:px-10">
        <header className="flex h-bar items-center justify-between gap-4">
          <Brand locale={locale} />
          <div className="lg:absolute lg:top-0 lg:right-10 lg:z-10 lg:flex lg:h-bar lg:items-center">
            {children}
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-12">
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl text-balance">{texts.firstTeam}</h1>
            <p className="text-base text-pretty text-muted">
              {texts.firstTeamText}
            </p>
          </div>
          <TeamForm
            texts={texts}
            submitLabel={texts.createTeam}
            examples={texts.teamExamples}
            onSave={onCreate}
          />
          <p className="text-muted">{texts.invitedHint}</p>
        </main>
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center gap-x-4 gap-y-3 border-t border-line/70 pt-5 max-md:hidden">
          <p className="min-w-0 flex-1 basis-48 text-muted">{texts.macHint}</p>
          <a href={DOWNLOAD_URL} className={UI_SECONDARY}>
            <Download aria-hidden className="size-4" />
            {download}
          </a>
        </div>
      </div>
      <div
        aria-hidden
        className="relative overflow-hidden border-l border-line/70 bg-hover/50 max-lg:hidden"
      >
        <div className="absolute top-1/2 left-14 flex w-[56rem] -translate-y-1/2 gap-3">
          {STATUSES.map((status, column) => (
            <div
              key={status}
              className="flex h-[26rem] flex-1 flex-col gap-2 rounded-panel bg-background p-2.5"
            >
              <div className="flex items-center gap-2 px-1 py-1 font-semibold">
                <StatusIcon status={status} />
                {texts[status]}
              </div>
              {texts.exampleTasks[column].map((title, row) => (
                <div
                  key={title}
                  className="rounded-control border border-line/70 bg-surface p-3 shadow-xs"
                >
                  <p className={status === "done" ? "text-muted" : ""}>
                    {title}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted">
                    {3 * row + column + 1}
                    <Avatar
                      isMe={(row + column) % 2 === 0}
                      name={texts.exampleMembers[(row + column) % 2]}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
