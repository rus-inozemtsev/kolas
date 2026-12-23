/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api
 */
"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import useSWR from "swr";
import { AccountMenu } from "@/components/AccountMenu";
import { Board } from "@/components/Board";
import { Brand } from "@/components/Brand";
import { InviteDialog } from "@/components/InviteDialog";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Modal } from "@/components/Modal";
import { TeamDialog } from "@/components/TeamDialog";
import { TeamForm } from "@/components/TeamForm";
import { load, send } from "@/lib/api";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { FIELD, TEXT_BUTTON } from "@/lib/styles";
import type { Account, Team } from "@/lib/types";

/** Value of the team list that opens the form of a new team. */
const NEW_TEAM = "new";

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
  const teamSelect = useRef<HTMLSelectElement>(null);
  const [dialog, setDialog] = useState<"team" | "newTeam" | null>(null);
  const { data: teams = initialTeams, mutate } = useSWR<Team[]>(
    "/api/teams",
    load,
    { fallbackData: initialTeams },
  );
  const team = teams.find(({ id }) => id === params.get("team")) ?? teams[0];
  const invite = params.get("invite");

  const createTeam = async (name: string) => {
    const { data } = await send<Team>("POST", "/api/teams", { name });
    await mutate();
    setParams({ team: data.id });
    setDialog(null);
  };

  const signOut = async () => {
    await send("POST", "/api/sign-out").catch(() => undefined);
    window.location.reload();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        <LanguageSwitcher current={locale} label={messages[locale].languages} />
        <AccountMenu
          account={account}
          accountUrl={accountUrl}
          texts={texts}
          onSignOut={signOut}
        />
      </header>

      <div className="mt-8 flex flex-col gap-6">
        {team ? (
          <>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <select
                ref={teamSelect}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.currentTarget.blur();
                  }
                }}
                aria-label={texts.team}
                value={team.id}
                onChange={(event) => {
                  if (event.target.value === NEW_TEAM) {
                    setDialog("newTeam");
                  } else {
                    setParams({ team: event.target.value });
                  }
                }}
                className={`max-w-xs font-heading font-semibold ${FIELD}`}
              >
                {teams.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
                <option value={NEW_TEAM}>+ {texts.newTeam}</option>
              </select>
              <button
                type="button"
                onClick={() => setDialog("team")}
                className={TEXT_BUTTON}
              >
                {texts.members}
              </button>
            </div>
            <Board
              key={team.id}
              teamId={team.id}
              taskId={params.get("task")}
              accountId={account.id}
              locale={locale}
              texts={texts}
              onSelectTeam={() => teamSelect.current?.focus()}
              onOpenTask={(task) =>
                setParams(task ? { team: team.id, task } : { team: team.id })
              }
            />
          </>
        ) : (
          <main className="flex max-w-xl flex-col gap-5 py-10">
            <h1 className="text-3xl text-balance">{texts.firstTeam}</h1>
            <TeamForm
              texts={texts}
              submitLabel={texts.createTeam}
              onSave={createTeam}
            />
          </main>
        )}
      </div>

      {dialog === "newTeam" && (
        <Modal title={texts.newTeam} onClose={() => setDialog(null)}>
          <div className="flex flex-col gap-5">
            <h2 className="text-2xl">{texts.newTeam}</h2>
            <TeamForm
              texts={texts}
              submitLabel={texts.createTeam}
              onSave={createTeam}
            />
            <button
              type="button"
              onClick={() => setDialog(null)}
              className={`self-start ${TEXT_BUTTON}`}
            >
              {texts.cancel}
            </button>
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
          onClose={() => setDialog(null)}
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
