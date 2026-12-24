/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/toggle_event
 */
"use client";

import Link from "next/link";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Key } from "@/components/Key";
import { TeamMark } from "@/components/TeamMark";
import { boardPath } from "@/lib/paths";
import type { Team } from "@/lib/types";
import { UI_ITEM } from "@/lib/ui";

/** Number of teams that have their own key. */
const KEY_COUNT = 9;

/** Change of the position in the list for each arrow key. */
const STEPS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };

/** Properties of the list. */
interface TeamListProps {
  teams: Team[];
  currentId: string;
  /** Name of the search field. */
  label: string;
  emptyText: string;
}

/**
 * Teams of the user with a search.
 *
 * - focuses the field when the menu opens and clears it when the menu closes
 * - moves the focus with the arrows
 * - opens the first found team with Enter and any team with its number
 */
export function TeamList({
  teams,
  currentId,
  label,
  emptyText,
}: TeamListProps) {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const found = teams.filter(({ name }) => name.toLowerCase().includes(words));

  useEffect(() => {
    const menu = root.current?.closest<HTMLElement>("[popover]");
    const handleToggle = (event: ToggleEvent) => {
      if (event.newState === "open") {
        field.current?.focus();
      } else {
        setQuery("");
      }
    };
    menu?.addEventListener("toggle", handleToggle);
    return () => menu?.removeEventListener("toggle", handleToggle);
  }, []);

  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const links = [...event.currentTarget.querySelectorAll<HTMLElement>("a")];
    const step = STEPS[event.key];
    if (step) {
      event.preventDefault();
      const index = links.findIndex((link) => link === document.activeElement);
      (links[index + step] ?? field.current)?.focus();
    } else if (!words && event.key >= "1" && event.key <= String(KEY_COUNT)) {
      const link = links[Number(event.key) - 1];
      if (link) {
        event.preventDefault();
        link.click();
      }
    } else if (event.key === "Enter" && event.target === field.current) {
      event.preventDefault();
      links[0]?.click();
    }
  };

  return (
    <div ref={root} onKeyDown={handleKeys}>
      <input
        ref={field}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={label}
        aria-label={label}
        className="mb-1.5 h-9 w-full border-b border-line px-2 outline-none placeholder:text-muted pointer-coarse:text-base"
      />
      <ul className="max-h-80 overflow-y-auto">
        {found.map((team) => {
          const position = teams.indexOf(team) + 1;
          const hasKey = position <= KEY_COUNT;
          return (
            <li key={team.id}>
              <Link
                href={boardPath(team.id)}
                prefetch={false}
                data-key={
                  hasKey ? `Digit${position} ⌘Digit${position}` : undefined
                }
                aria-current={team.id === currentId ? "true" : undefined}
                className={`aria-[current]:font-semibold ${UI_ITEM}`}
              >
                <TeamMark name={team.name} />
                <span className="mr-auto min-w-0 truncate">{team.name}</span>
                {hasKey && <Key>{String(position)}</Key>}
              </Link>
            </li>
          );
        })}
        {found.length === 0 && (
          <li className="px-2 py-1.5 text-muted">{emptyText}</li>
        )}
      </ul>
    </div>
  );
}
