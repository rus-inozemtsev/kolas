/**
 * @see https://tailwindcss.com/docs/responsive-design
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Download } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { AccountButton } from "@/components/AccountButton";
import { AccountMenu } from "@/components/AccountMenu";
import { AppHeader } from "@/components/AppHeader";
import { Avatar } from "@/components/Avatar";
import { StatusIcon } from "@/components/StatusIcon";
import { TeamForm } from "@/components/TeamForm";
import { DOWNLOAD_URL } from "@/lib/download";
import { createTeam } from "@/lib/team-actions";
import { STATUSES } from "@/lib/types";

/** Properties of the screen of a new team. */
interface FirstTeamProps {
  /** Address of the previous screen. A user without teams has none. */
  backPath?: string;
}

/** Screen with the form of a new team next to an example of a board. */
export function FirstTeam({ backPath }: FirstTeamProps) {
  const { locale, texts } = useApp();
  return (
    <div className="relative grid min-h-(--app-height) text-sm lg:grid-cols-[minmax(28rem,2fr)_3fr]">
      <div className="flex flex-col px-6 pb-8 sm:px-10">
        <AppHeader locale={locale}>
          <div className="lg:absolute lg:top-0 lg:right-6 lg:z-10 lg:flex lg:h-bar lg:items-center">
            <AccountButton />
            <AccountMenu />
          </div>
        </AppHeader>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-12">
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl text-balance">
              {backPath ? texts.newTeam : texts.firstTeam}
            </h1>
            <p className="text-base text-pretty text-muted">
              {texts.firstTeamText}
            </p>
          </div>
          <TeamForm
            action={(_, form) => createTeam(texts, form)}
            label={texts.name}
            submitLabel={texts.createTeam}
            examples={texts.teamExamples}
          >
            {backPath && (
              <AppLink
                href={backPath}
                className="ui-button ui-button-secondary"
              >
                {texts.cancel}
              </AppLink>
            )}
          </TeamForm>
          <p className="text-muted">{texts.invitedHint}</p>
        </main>
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-5 max-md:hidden desktop:hidden">
          <p className="min-w-0 flex-1 basis-48 text-muted">{texts.macHint}</p>
          <a href={DOWNLOAD_URL} className="ui-button ui-button-secondary">
            <Download aria-hidden className="size-4" />
            {texts.download}
          </a>
        </div>
      </div>
      <div
        aria-hidden
        className="relative overflow-hidden border-l border-line bg-panel max-lg:hidden"
      >
        <div className="absolute top-1/2 left-14 flex w-224 -translate-y-1/2 gap-3">
          {STATUSES.map((status, column) => (
            <div key={status} className="flex h-104 flex-1 flex-col gap-2 p-1">
              <div className="flex items-center gap-2 px-1 py-1 text-sm font-medium">
                <StatusIcon status={status} />
                {texts[status]}
              </div>
              {texts.exampleTasks[column].map((title, row) => (
                <div
                  key={title}
                  className="rounded-control border border-line bg-card p-3"
                >
                  <p className={status === "done" ? "text-muted" : ""}>
                    {title}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-faint">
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
