/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronsUpDown } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { TeamMark } from "@/components/TeamMark";
import { TEAMS_ID } from "@/components/TeamMenu";
import type { Team } from "@/lib/types";

/** Button that opens the menu of the teams where the sidebar is hidden. */
export function TeamButton({ team }: { team: Team }) {
  const { texts } = useApp();
  return (
    <button
      type="button"
      popoverTarget={TEAMS_ID}
      aria-label={`${texts.team}: ${team.name}`}
      className="-ml-1.5 flex h-touch min-w-0 items-center gap-2 rounded-control px-1.5 text-base font-semibold outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 wide:hidden"
    >
      <TeamMark name={team.name} />
      <span className="min-w-0 truncate">{team.name}</span>
      <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-faint" />
    </button>
  );
}
