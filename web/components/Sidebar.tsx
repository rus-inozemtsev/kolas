/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { Download, Keyboard, Plus } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { Key } from "@/components/Key";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import type { Team } from "@/lib/types";
import { UI_ITEM } from "@/lib/ui";

/** Properties of the sidebar. */
interface SidebarProps {
  locale: Locale;
  teams: Team[];
  selectedId: string;
  onSelect: (teamId: string) => void;
  onNewTeam: () => void;
  onHelp: () => void;
  /** Menu of the account. */
  children: ReactNode;
}

/**
 * Moves the focus along the list of teams with the arrows.
 *
 * - finds the button with the focus among the buttons of the list
 * - focuses the next or the previous one
 */
function moveFocus(event: KeyboardEvent<HTMLElement>): void {
  const steps: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };
  const step = steps[event.key];
  if (step) {
    event.preventDefault();
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const index = buttons.findIndex((item) => item === document.activeElement);
    buttons[index + step]?.focus();
  }
}

/** Side panel with the teams, the Mac app, the keys and the account. */
export function Sidebar({
  locale,
  teams,
  selectedId,
  onSelect,
  onNewTeam,
  onHelp,
  children,
}: SidebarProps) {
  const { app: texts, download } = messages[locale];
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-hover/50">
      <div className="flex h-14 shrink-0 items-center px-4">
        <Brand locale={locale} />
      </div>
      <nav
        aria-label={texts.teams}
        onKeyDown={moveFocus}
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-2"
      >
        <h2 className="px-2 pb-1.5 text-[0.8125rem] font-[450] tracking-normal text-muted">
          {texts.teams}
        </h2>
        {teams.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            data-team={id}
            aria-current={id === selectedId ? "true" : undefined}
            onClick={() => onSelect(id)}
            className={`group aria-[current]:bg-white aria-[current]:font-semibold aria-[current]:shadow-xs ${UI_ITEM}`}
          >
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-md bg-line/80 text-[0.8125rem] font-bold group-aria-[current]:bg-red-700 group-aria-[current]:text-white"
            >
              {[...name.trim()][0]?.toUpperCase()}
            </span>
            <span className="min-w-0 truncate">{name}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onNewTeam}
          className={`text-muted hover:text-foreground ${UI_ITEM}`}
        >
          <span className="flex size-6 shrink-0 items-center justify-center">
            <Plus aria-hidden className="size-4" />
          </span>
          {texts.newTeam}
        </button>
      </nav>
      <div className="flex shrink-0 flex-col gap-0.5 border-t border-line/70 p-2">
        <a href={DOWNLOAD_URL} className={`max-md:hidden ${UI_ITEM}`}>
          <Download aria-hidden className="mx-1 size-4 shrink-0" />
          {download}
        </a>
        <button
          type="button"
          onClick={onHelp}
          className={`max-md:hidden ${UI_ITEM}`}
        >
          <Keyboard aria-hidden className="mx-1 size-4 shrink-0" />
          <span className="mr-auto">{texts.keys}</span>
          <Key>?</Key>
        </button>
        {children}
      </div>
    </div>
  );
}
