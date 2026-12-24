/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 */
import { Workspace } from "@/components/Workspace";
import { workspaceTexts } from "@/lib/messages";
import { parseAddress } from "@/lib/paths";
import { loadView } from "@/lib/server-view";
import { getLocale, requireSession } from "@/lib/session";

/** Working part at an address with the first screen from the server. */
export async function WorkspacePage({ address }: { address: string }) {
  const session = await requireSession(address);
  const [locale, view] = await Promise.all([
    getLocale(),
    loadView(session, parseAddress(address)),
  ]);
  return (
    <Workspace
      locale={locale}
      texts={workspaceTexts(locale)}
      first={{ address, view }}
    />
  );
}
