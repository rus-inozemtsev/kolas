import type { Metadata } from "next";
import { WorkspacePage } from "@/components/WorkspacePage";
import { messages } from "@/lib/messages";
import { NEW_TEAM_PATH } from "@/lib/paths";
import { getLocale } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].app.newTeam };
}

/** Screen with the form of a new team. */
export default function Page() {
  return <WorkspacePage address={NEW_TEAM_PATH} />;
}
