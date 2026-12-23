/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
 */
"use client";

import { useState } from "react";
import useSWR from "swr";
import { Modal } from "@/components/Modal";
import { TeamForm } from "@/components/TeamForm";
import { ApiError, load, send } from "@/lib/api";
import { LOCALES, type Locale } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import { type Invite, type Member, memberName, type Team } from "@/lib/types";

/** Properties of the team window. */
interface TeamDialogProps {
  locale: Locale;
  team: Team;
  accountId: string;
  /** Called after a change of the team, its members or the list of teams. */
  onChange: () => Promise<unknown>;
  onClose: () => void;
}

/** Window with the members of a team, the invitation and the settings for the owner. */
export function TeamDialog({
  locale,
  team,
  accountId,
  onChange,
  onClose,
}: TeamDialogProps) {
  const texts = messages[locale].app;
  const path = `/api/teams/${team.id}`;
  const isOwner = team.role === "owner";
  const { data: members = [], mutate } = useSWR<Member[]>(
    `${path}/members`,
    load,
  );
  const [inviteUrl, setInviteUrl] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [notice, setNotice] = useState("");

  /** Runs a change and shows its error. */
  const run = async (change: () => Promise<unknown>) => {
    setNotice("");
    try {
      await change();
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
  };

  const invite = () =>
    run(async () => {
      const { data } = await send<Invite>("POST", `${path}/invite`);
      const url = new URL(LOCALES[locale], window.location.origin);
      url.searchParams.set("invite", data.token);
      setIsCopied(false);
      setInviteUrl(url.href);
    });

  const revoke = () =>
    run(async () => {
      await send("DELETE", `${path}/invite`);
      setInviteUrl("");
      setNotice(texts.revoked);
    });

  const removeMember = (userId: string) => {
    if (window.confirm(texts.removeMember)) {
      void run(async () => {
        await send("DELETE", `${path}/members/${encodeURIComponent(userId)}`);
        await Promise.all([mutate(), onChange()]);
      });
    }
  };

  const quit = (question: string, address: string) => {
    if (window.confirm(question)) {
      void run(async () => {
        await send("DELETE", address);
        onClose();
        await onChange();
      });
    }
  };

  return (
    <Modal title={team.name} onClose={onClose}>
      <div className="flex flex-col gap-6">
        <div className="flex items-baseline gap-5">
          <h2 className="mr-auto min-w-0 truncate text-2xl">{team.name}</h2>
          <button type="button" onClick={onClose} className={TEXT_BUTTON}>
            {texts.close}
          </button>
        </div>

        {isOwner && (
          <TeamForm
            texts={texts}
            name={team.name}
            submitLabel={texts.save}
            onSave={async (name) => {
              await send("PATCH", path, { name });
              await onChange();
            }}
          />
        )}

        <section>
          <h3 className="font-heading font-semibold">{texts.members}</h3>
          <ul className="mt-2 border-t border-line">
            {members.map((member) => (
              <li
                key={member.userId}
                className="flex items-baseline gap-4 border-b border-line py-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{memberName(member)}</span>
                  {member.name && member.email && (
                    <span className="block truncate text-base text-muted">
                      {member.email}
                    </span>
                  )}
                </span>
                {member.role === "owner" && (
                  <span className="text-base text-muted">{texts.owner}</span>
                )}
                {isOwner && member.userId !== accountId && (
                  <button
                    type="button"
                    onClick={() => removeMember(member.userId)}
                    className={`text-muted ${TEXT_BUTTON}`}
                  >
                    {texts.remove}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {isOwner && (
          <section className="flex flex-col items-start gap-3">
            {inviteUrl && (
              <div className="flex w-full gap-3">
                <input
                  readOnly
                  value={inviteUrl}
                  aria-label={texts.invite}
                  onFocus={(event) => event.target.select()}
                  className={`min-w-0 flex-1 ${FIELD}`}
                />
                <button
                  type="button"
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(inviteUrl);
                      setIsCopied(true);
                    })
                  }
                  className={PRIMARY_BUTTON}
                >
                  {isCopied ? texts.copied : texts.copy}
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <button type="button" onClick={invite} className={TEXT_BUTTON}>
                {texts.invite}
              </button>
              <button
                type="button"
                onClick={revoke}
                className={`text-muted ${TEXT_BUTTON}`}
              >
                {texts.revoke}
              </button>
            </div>
            <p className="text-base text-muted">{texts.inviteHint}</p>
          </section>
        )}

        {notice && (
          <p role="status" className="text-danger">
            {notice}
          </p>
        )}

        <button
          type="button"
          onClick={() =>
            isOwner
              ? quit(texts.deleteTeamConfirm, path)
              : quit(
                  texts.leaveConfirm,
                  `${path}/members/${encodeURIComponent(accountId)}`,
                )
          }
          className={`self-start text-danger ${TEXT_BUTTON}`}
        >
          {isOwner ? texts.deleteTeam : texts.leave}
        </button>
      </div>
    </Modal>
  );
}
