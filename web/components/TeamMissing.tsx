import Link from "next/link";
import { messages } from "@/lib/messages";
import { APP_PATH } from "@/lib/paths";
import { getLocale } from "@/lib/session";
import { UI_PRIMARY } from "@/lib/ui";

/** Screen for a team that does not exist or is not available to the user. */
export async function TeamMissing() {
  const { app: texts } = messages[await getLocale()];
  return (
    <main className="mx-auto flex min-h-(--app-height) max-w-md flex-col items-start justify-center gap-6 px-6 text-sm">
      <h1 className="text-3xl">{texts.teamMissing}</h1>
      <Link href={APP_PATH} className={UI_PRIMARY}>
        {texts.toMyTeams}
      </Link>
    </main>
  );
}
