import type { Metadata } from "next";
import { WorkspacePage } from "@/components/WorkspacePage";
import { messages } from "@/lib/messages";
import { settingsPath } from "@/lib/paths";
import { getLocale } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].app.teamSettings };
}

/** Settings of a team. */
export default async function Page({
  params,
}: PageProps<"/app/[team]/settings">) {
  return <WorkspacePage address={settingsPath((await params).team)} />;
}
