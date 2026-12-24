/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { TeamButton } from "@/components/AppShell";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { boardPath } from "@/lib/paths";
import type { Account, Team } from "@/lib/types";

/** Properties of the header. */
interface PanelHeaderProps {
  locale: Locale;
  team: Team;
  account: Account;
  /** Name of the open section. */
  title: string;
  /** Buttons of the section. */
  children?: ReactNode;
}

/** Header of the main panel: the path to the section, its buttons, the Mac app and the account. */
export function PanelHeader({
  locale,
  team,
  account,
  title,
  children,
}: PanelHeaderProps) {
  return (
    <header className="@container flex h-14 shrink-0 items-center gap-3 border-line px-4 md:h-12 md:border-b">
      <TeamButton team={team} />
      <span className="flex min-w-0 items-center gap-1.5 text-[0.8125rem] max-lg:hidden">
        <Link
          href={boardPath(team.id)}
          className="truncate text-muted outline-none hover:text-foreground focus-visible:text-foreground"
        >
          {team.name}
        </Link>
        <ChevronRight aria-hidden className="size-3.5 shrink-0 text-faint" />
        <h1 className="truncate font-medium tracking-normal">{title}</h1>
      </span>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        <a
          href={DOWNLOAD_URL}
          className="border-b border-foreground/25 text-[0.8125rem] whitespace-nowrap outline-none hover:border-foreground focus-visible:border-foreground @max-2xl:hidden desktop:hidden"
        >
          {messages[locale].download}
        </a>
        {children}
        <AccountMenu locale={locale} account={account} />
      </div>
    </header>
  );
}
