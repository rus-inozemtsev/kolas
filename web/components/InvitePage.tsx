"use client";

import { AccountButton } from "@/components/AccountButton";
import { AccountMenu } from "@/components/AccountMenu";
import { ActionForm } from "@/components/ActionForm";
import { useApp } from "@/components/AppContext";
import { AppHeader } from "@/components/AppHeader";
import { Stage } from "@/components/Stage";
import { APP_PATH } from "@/lib/paths";
import { joinTeam } from "@/lib/team-actions";

/** Properties of the page. */
interface InvitePageProps {
  token: string;
  /** Name of the team, or null if the invitation is not valid. */
  teamName: string | null;
}

/** Page that offers to join the team of an invitation. */
export function InvitePage({ token, teamName }: InvitePageProps) {
  const { locale, texts } = useApp();
  return (
    <div className="flex min-h-(--app-height) flex-col px-6 text-sm">
      <AppHeader locale={locale}>
        <AccountButton />
        <AccountMenu />
      </AppHeader>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 pt-12 pb-24">
        <Stage status="todo" />
        <div className="flex flex-col gap-2">
          <p className="text-base text-muted">{texts.inviteTitle}</p>
          <h1 className="text-3xl wrap-break-word">
            {teamName ?? texts.inviteInvalid}
          </h1>
        </div>
        <ActionForm
          action={() => joinTeam(texts, token)}
          className="flex flex-wrap items-center gap-2"
        >
          {teamName && (
            <button
              type="submit"
              autoFocus
              className="ui-button ui-button-primary"
            >
              {texts.join}
            </button>
          )}
          <a href={APP_PATH} className="ui-button ui-button-secondary">
            {texts.close}
          </a>
        </ActionForm>
      </main>
    </div>
  );
}
