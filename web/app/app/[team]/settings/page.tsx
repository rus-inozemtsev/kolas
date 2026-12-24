import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { TeamSettings } from "@/components/TeamSettings";
import { TeamMissing } from "@/components/TeamMissing";
import { loadSummary } from "@/lib/board";
import { messages } from "@/lib/messages";
import { settingsPath } from "@/lib/paths";
import { getLocale, requireSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].app.teamSettings };
}

/** Settings of a team. */
export default async function Page({
  params,
}: PageProps<"/app/[team]/settings">) {
  const { team: teamId } = await params;
  const { account, teams } = await requireSession(settingsPath(teamId));
  const team = teams.find(({ id }) => id === teamId);
  if (!team) {
    return <TeamMissing />;
  }
  const [locale, { members, count }] = await Promise.all([
    getLocale(),
    loadSummary(teamId),
  ]);
  return (
    <AppShell
      key={teamId}
      team={team}
      teams={teams}
      members={members}
      count={count}
      accountId={account.id}
      who={null}
      texts={messages[locale].app}
    >
      <TeamSettings
        locale={locale}
        team={team}
        account={account}
        members={members}
      />
    </AppShell>
  );
}
