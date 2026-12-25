/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronsUpDown } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { TeamMark } from "@/components/TeamMark";
import { TEAMS_ID } from "@/components/TeamMenu";
import type { Team } from "@/lib/types";

/** Header of the sidebar: the button that opens the menu of the teams. The narrow sidebar keeps only the letter of the team. */
export function TeamSwitcher({ team }: { team: Team }) {
  const { texts } = useApp();
  return (
    <button
      type="button"
      popoverTarget={TEAMS_ID}
      data-key="KeyT"
      data-hint="T"
      aria-label={`${texts.team}: ${team.name}`}
      className="flex h-control shrink-0 items-center gap-2 rounded-control px-2 text-left font-medium outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 not-compact:focus-visible:ring-inset pointer-coarse:focus-visible:ring-inset pointer-coarse:h-touch compact:mb-1 compact:w-8 compact:justify-center compact:px-0 compact:pointer-coarse:w-touch"
    >
      <TeamMark name={team.name} className="compact:size-8" />
      <span data-caption className="min-w-0 truncate compact:hidden">
        {team.name}
      </span>
      <ChevronsUpDown
        aria-hidden
        className="ml-auto size-4 shrink-0 text-faint compact:hidden"
      />
    </button>
  );
}
