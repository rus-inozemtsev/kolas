import type { Metadata } from "next";
import { AppProvider } from "@/components/AppContext";
import { InvitePage } from "@/components/InvitePage";
import { messages, workspaceTexts } from "@/lib/messages";
import { invitePath } from "@/lib/paths";
import { callApi } from "@/lib/server-api";
import { getLocale, requireSession } from "@/lib/session";
import type { Team } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].app.inviteTitle };
}

/** Page of an invitation to a team. */
export default async function Page({
  params,
}: PageProps<"/app/invite/[token]">) {
  const token = decodeURIComponent((await params).token);
  const { account } = await requireSession(invitePath(token));
  const { data } = await callApi<Pick<Team, "name">>(
    "GET",
    `/api/invites/${encodeURIComponent(token)}`,
  );
  const locale = await getLocale();
  return (
    <AppProvider value={{ locale, texts: workspaceTexts(locale), account }}>
      <InvitePage token={token} teamName={data?.name ?? null} />
    </AppProvider>
  );
}
