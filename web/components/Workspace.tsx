/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
 * @see https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api
 */
"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { AccountMenu } from "@/components/AccountMenu";
import { Board } from "@/components/Board";
import { FirstTeam } from "@/components/FirstTeam";
import { InviteDialog } from "@/components/InviteDialog";
import { KeysDialog } from "@/components/KeysDialog";
import { Modal, ModalHeader } from "@/components/Modal";
import { Sidebar } from "@/components/Sidebar";
import { TeamDialog } from "@/components/TeamDialog";
import { TeamForm } from "@/components/TeamForm";
import { load, send } from "@/lib/api";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import type { Account, Team } from "@/lib/types";
import { UI_SECONDARY } from "@/lib/ui";

/** Changes the parameters in the address of the page without loading it. */
function setParams(params: Record<string, string>): void {
  const query = new URLSearchParams(params).toString();
  window.history.replaceState(null, "", query ? `?${query}` : "?");
}

/** Properties of the workspace. */
interface WorkspaceProps {
  locale: Locale;
  account: Account;
  initialTeams: Team[];
  accountUrl: string;
}

/** Teams of the user with the board of the selected one. The address keeps the open team and task. */
export function Workspace({
  locale,
  account,
  initialTeams,
  accountUrl,
}: WorkspaceProps) {
  const texts = messages[locale].app;
  const params = useSearchParams();
  const [dialog, setDialog] = useState<
    "team" | "newTeam" | "keys" | "menu" | null
  >(null);
  const { data: teams = initialTeams, mutate } = useSWR<Team[]>(
    "/api/teams",
    load,
    { fallbackData: initialTeams },
  );
  const team = teams.find(({ id }) => id === params.get("team")) ?? teams[0];
  const invite = params.get("invite");
  const close = () => setDialog(null);

  const createTeam = async (name: string) => {
    const { data } = await send<Team>("POST", "/api/teams", { name });
    await mutate();
    setParams({ team: data.id });
    close();
  };

  const accountMenu = (
    <div className="flex shrink-0 items-center gap-3">
      <a
        href={DOWNLOAD_URL}
        className="border-b border-foreground/25 text-sm whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 max-sm:hidden"
      >
        {messages[locale].download}
      </a>
      <AccountMenu locale={locale} account={account} accountUrl={accountUrl} />
    </div>
  );

  const sidebar = team && (
    <Sidebar
      locale={locale}
      teams={teams}
      selectedId={team.id}
      onSelect={(id) => {
        setParams({ team: id });
        close();
      }}
      onNewTeam={() => setDialog("newTeam")}
      onHelp={() => setDialog("keys")}
    />
  );

  return (
    <div className="text-sm">
      {team ? (
        <div className="flex h-dvh overflow-hidden">
          <aside className="flex w-sidebar shrink-0 border-r border-line/70 max-lg:hidden">
            {sidebar}
          </aside>
          <Board
            key={team.id}
            team={team}
            taskId={params.get("task")}
            accountId={account.id}
            locale={locale}
            texts={texts}
            onSelectTeam={() => {
              const button = document.querySelector<HTMLElement>(
                "[data-team][aria-current]",
              );
              if (button?.checkVisibility()) {
                button.focus();
              } else {
                setDialog("menu");
              }
            }}
            onOpenTask={(task) =>
              setParams(task ? { team: team.id, task } : { team: team.id })
            }
            onOpenTeam={() => setDialog("team")}
            onOpenMenu={() => setDialog("menu")}
            onHelp={() => setDialog("keys")}
          >
            {accountMenu}
          </Board>
        </div>
      ) : (
        <FirstTeam locale={locale} onCreate={createTeam}>
          {accountMenu}
        </FirstTeam>
      )}

      {dialog === "menu" && (
        <Modal title={texts.teams} variant="left" onClose={close}>
          {sidebar}
        </Modal>
      )}
      {dialog === "keys" && <KeysDialog texts={texts} onClose={close} />}
      {dialog === "newTeam" && (
        <Modal title={texts.newTeam} onClose={close}>
          <ModalHeader closeLabel={texts.close} onClose={close}>
            {texts.newTeam}
          </ModalHeader>
          <div className="p-4">
            <TeamForm
              texts={texts}
              submitLabel={texts.createTeam}
              examples={texts.teamExamples}
              onSave={createTeam}
            >
              <button type="button" onClick={close} className={UI_SECONDARY}>
                {texts.cancel}
              </button>
            </TeamForm>
          </div>
        </Modal>
      )}
      {dialog === "team" && team && (
        <TeamDialog
          key={team.id}
          locale={locale}
          team={team}
          accountId={account.id}
          onChange={() => mutate()}
          onClose={close}
        />
      )}
      {invite && (
        <InviteDialog
          token={invite}
          texts={texts}
          onJoin={async (id) => {
            await mutate();
            setParams({ team: id });
          }}
          onClose={() => setParams(team ? { team: team.id } : {})}
        />
      )}
    </div>
  );
}
