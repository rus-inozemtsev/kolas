import { AppLink } from "@/components/AppLink";
import { APP_PATH } from "@/lib/paths";
import { UI_PRIMARY } from "@/lib/ui";

/** Screen for a team that does not exist or is not available to the user. */
export function TeamMissing({ text, label }: { text: string; label: string }) {
  return (
    <main className="mx-auto flex min-h-(--app-height) max-w-md flex-col items-start justify-center gap-6 px-6 text-sm">
      <h1 className="text-3xl">{text}</h1>
      <AppLink href={APP_PATH} className={UI_PRIMARY}>
        {label}
      </AppLink>
    </main>
  );
}
