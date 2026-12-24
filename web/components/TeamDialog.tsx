/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { Link, X } from "lucide-react";
import { useState } from "react";
import useSWR from "swr";
import { Avatar } from "@/components/Avatar";
import { Modal, ModalHeader } from "@/components/Modal";
import { TeamForm } from "@/components/TeamForm";
import { ApiError, load, send } from "@/lib/api";
import { LOCALES, type Locale } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { type Invite, type Member, memberName, type Team } from "@/lib/types";
import { UI_FIELD, UI_ICON, UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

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
      <ModalHeader closeLabel={texts.close} onClose={onClose}>
        <span className="truncate">{team.name}</span>
      </ModalHeader>
      <div className="flex min-h-0 flex-col gap-6 overflow-y-auto p-5">
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold">{texts.members}</h3>
          <ul className="divide-y divide-line/70 rounded-lg border border-line bg-white">
            {members.map((member) => (
              <li
                key={member.userId}
                className="flex min-h-12 items-center gap-3 py-2 pr-1.5 pl-3"
              >
                <Avatar
                  id={member.userId}
                  name={memberName(member)}
                  className="size-7"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-[450]">
                    {memberName(member)}
                  </span>
                  {member.name && member.email && (
                    <span className="block truncate text-[0.8125rem] text-muted">
                      {member.email}
                    </span>
                  )}
                </span>
                {member.role === "owner" && (
                  <span className="pr-2 text-[0.8125rem] text-muted">
                    {texts.owner}
                  </span>
                )}
                {isOwner && member.userId !== accountId && (
                  <button
                    type="button"
                    onClick={() => removeMember(member.userId)}
                    aria-label={`${texts.remove}: ${memberName(member)}`}
                    title={texts.remove}
                    className={UI_ICON}
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {isOwner && (
          <section className="flex flex-col gap-2">
            <h3 className="font-semibold">{texts.inviteSection}</h3>
            <p className="text-muted">{texts.inviteHint}</p>
            {inviteUrl && (
              <div className="flex gap-2">
                <input
                  readOnly
                  value={inviteUrl}
                  aria-label={texts.invite}
                  onFocus={(event) => event.target.select()}
                  className={UI_FIELD}
                />
                <button
                  type="button"
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(inviteUrl);
                      setIsCopied(true);
                    })
                  }
                  className={UI_PRIMARY}
                >
                  {isCopied ? texts.copied : texts.copy}
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={invite} className={UI_SECONDARY}>
                <Link aria-hidden className="size-4" />
                {texts.invite}
              </button>
              <button
                type="button"
                onClick={revoke}
                className="h-9 rounded-lg px-3 text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/20"
              >
                {texts.revoke}
              </button>
            </div>
          </section>
        )}

        {notice && (
          <p role="status" className="text-danger">
            {notice}
          </p>
        )}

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

        <div className="border-t border-line/70 pt-4">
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
            className="-mx-3 h-9 rounded-lg px-3 text-danger outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/20"
          >
            {isOwner ? texts.deleteTeam : texts.leave}
          </button>
        </div>
      </div>
    </Modal>
  );
}
