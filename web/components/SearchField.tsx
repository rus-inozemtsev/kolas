/**
 * @see https://nextjs.org/docs/app/api-reference/functions/use-router
 * @see https://nextjs.org/docs/app/api-reference/functions/use-search-params
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Key } from "@/components/Key";
import { type BoardQuery, boardPath } from "@/lib/paths";

/** Pause in typing after which the search starts, in milliseconds. */
const DELAY = 250;

/** Properties of the field. */
interface SearchFieldProps {
  teamId: string;
  label: string;
  /** Words from the address. */
  query: string;
  id?: string;
  className?: string;
}

/**
 * Field that searches the tasks while the user types.
 *
 * - writes the words to the address of the board after a pause
 * - keeps the filter by the assignee
 * - clears the words with Escape
 */
export function SearchField({
  teamId,
  label,
  query,
  id,
  className = "",
}: SearchFieldProps) {
  const router = useRouter();
  const params = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (value: string, delay = DELAY) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next: BoardQuery = {
        q: value.trim(),
        who: params.get("who") ?? undefined,
      };
      router.replace(boardPath(teamId, next), { scroll: false });
    }, delay);
  };

  return (
    <label
      className={`flex h-8 shrink-0 cursor-text items-center gap-2.5 rounded-control px-2 text-muted hover:bg-hover has-focus:bg-selected has-focus:text-foreground pointer-coarse:h-touch ${className}`}
    >
      <Search aria-hidden className="size-4 shrink-0" />
      <input
        id={id}
        type="search"
        name="q"
        data-key="⌘KeyK Slash"
        defaultValue={query}
        maxLength={200}
        placeholder={label}
        aria-label={label}
        onChange={(event) => search(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            if (event.currentTarget.value) {
              event.currentTarget.value = "";
              search("", 0);
            }
            event.currentTarget.blur();
          }
        }}
        className="peer w-full min-w-0 text-foreground outline-none placeholder:text-muted pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden"
      />
      <span className="peer-focus:hidden peer-[:not(:placeholder-shown)]:hidden">
        <Key>⌘K</Key>
      </span>
    </label>
  );
}
