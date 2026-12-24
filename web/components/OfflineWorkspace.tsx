import { UpdateNotice } from "@/components/UpdateNotice";
import { WindowHeader } from "@/components/WindowHeader";
import { Workspace } from "@/components/Workspace";
import type { Locale } from "@/lib/locales";
import { messages, workspaceTexts } from "@/lib/messages";

/** Properties of the working part without the server. */
interface OfflineWorkspaceProps {
  locale: Locale;
  /** Whether the page is inside the Mac app, which updates itself. */
  isDesktop?: boolean;
}

/** Working part that is prepared for all users and takes the data from the device. */
export function OfflineWorkspace({ locale, isDesktop }: OfflineWorkspaceProps) {
  const { app: texts } = messages[locale];
  return (
    <>
      <WindowHeader />
      <Workspace locale={locale} texts={workspaceTexts(locale)} first={null} />
      {!isDesktop && (
        <UpdateNotice
          locale={locale}
          text={texts.updateReady}
          action={texts.update}
        />
      )}
    </>
  );
}
