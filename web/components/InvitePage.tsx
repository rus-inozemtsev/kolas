import Link from "next/link";
import { AccountMenu } from "@/components/AccountMenu";
import { ActionForm } from "@/components/ActionForm";
import { AppHeader } from "@/components/AppHeader";
import { Stage } from "@/components/Stage";
import { joinTeam } from "@/lib/actions";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { APP_PATH } from "@/lib/paths";
import type { Account } from "@/lib/types";
import { UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Properties of the page. */
interface InvitePageProps {
  locale: Locale;
  account: Account;
  token: string;
  /** Name of the team, or null if the invitation is not valid. */
  teamName: string | null;
}

/** Page that offers to join the team of an invitation. */
export function InvitePage({
  locale,
  account,
  token,
  teamName,
}: InvitePageProps) {
  const texts = messages[locale].app;
  return (
    <div className="flex min-h-(--app-height) flex-col px-6 text-sm">
      <AppHeader locale={locale}>
        <AccountMenu locale={locale} account={account} />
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
          action={joinTeam.bind(null, token)}
          className="flex flex-wrap items-center gap-2"
        >
          {teamName && (
            <button type="submit" autoFocus className={UI_PRIMARY}>
              {texts.join}
            </button>
          )}
          <Link href={APP_PATH} className={UI_SECONDARY}>
            {texts.close}
          </Link>
        </ActionForm>
      </main>
    </div>
  );
}
