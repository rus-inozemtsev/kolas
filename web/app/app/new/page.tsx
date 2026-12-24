import type { Metadata } from "next";
import { FirstTeam } from "@/components/FirstTeam";
import { messages } from "@/lib/messages";
import { APP_PATH, NEW_TEAM_PATH } from "@/lib/paths";
import { getLocale, requireSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].app.newTeam };
}

/** Screen with the form of a new team. */
export default async function Page() {
  const { account, teams } = await requireSession(NEW_TEAM_PATH);
  return (
    <FirstTeam
      locale={await getLocale()}
      account={account}
      backPath={teams.length > 0 ? APP_PATH : undefined}
    />
  );
}
