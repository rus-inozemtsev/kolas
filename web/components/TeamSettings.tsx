/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { X } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { ConfirmButton } from "@/components/ConfirmButton";
import { InviteLink } from "@/components/InviteLink";
import { PanelHeader } from "@/components/PanelHeader";
import { TeamForm } from "@/components/TeamForm";
import { deleteTeam, leaveTeam, removeMember, renameTeam } from "@/lib/actions";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { type Account, type Member, memberName, type Team } from "@/lib/types";
import { UI_ICON } from "@/lib/ui";

/** Properties of the settings. */
interface TeamSettingsProps {
  locale: Locale;
  team: Team;
  account: Account;
  members: Member[];
}

/** Members of a team, the invitation and the settings for the owner. */
export function TeamSettings({
  locale,
  team,
  account,
  members,
}: TeamSettingsProps) {
  const texts = messages[locale].app;
  const isOwner = team.role === "owner";
  const quitLabel = isOwner ? texts.deleteTeam : texts.leave;
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <PanelHeader
        locale={locale}
        team={team}
        account={account}
        title={texts.teamSettings}
      />
      <div className="flex flex-1 flex-col gap-10 overflow-y-auto px-4 py-6 md:px-10 md:py-10">
        <section className="flex w-full max-w-xl flex-col gap-3">
          <h2 className="text-base">{texts.members}</h2>
          <ul className="divide-y divide-line rounded-control border border-line bg-card">
            {members.map((member) => {
              const name = memberName(member);
              const isMe = member.userId === account.id;
              return (
                <li
                  key={member.userId}
                  className="flex min-h-13 items-center gap-3 py-2 pr-2 pl-3"
                >
                  <Avatar isMe={isMe} isLarge name={name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{name}</span>
                    {member.name && member.email && (
                      <span className="block truncate text-xs text-muted">
                        {member.email}
                      </span>
                    )}
                  </span>
                  {member.role === "owner" && (
                    <span className="pr-2 text-xs text-muted">
                      {texts.owner}
                    </span>
                  )}
                  {isOwner && !isMe && (
                    <ConfirmButton
                      action={removeMember.bind(null, team.id, member.userId)}
                      title={`${texts.remove}: ${name}`}
                      text={texts.removeMember}
                      confirmLabel={texts.remove}
                      cancelLabel={texts.cancel}
                      label={`${texts.remove}: ${name}`}
                      className={UI_ICON}
                    >
                      <X aria-hidden className="size-4" />
                    </ConfirmButton>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
        {isOwner && (
          <section className="flex w-full max-w-xl flex-col gap-3">
            <h2 className="text-base">{texts.inviteSection}</h2>
            <p className="-mt-2 text-muted">{texts.inviteHint}</p>
            <InviteLink
              teamId={team.id}
              texts={{
                invite: texts.invite,
                revoke: texts.revoke,
                revoked: texts.revoked,
                copy: texts.copy,
                copied: texts.copied,
              }}
            />
          </section>
        )}
        {isOwner && (
          <section className="w-full max-w-xl">
            <TeamForm
              action={renameTeam.bind(null, team.id)}
              label={texts.name}
              name={team.name}
              submitLabel={texts.save}
            />
          </section>
        )}
        <div>
          <ConfirmButton
            action={
              isOwner
                ? deleteTeam.bind(null, team.id)
                : leaveTeam.bind(null, team.id, account.id)
            }
            title={`${quitLabel}: ${team.name}`}
            text={isOwner ? texts.deleteTeamConfirm : texts.leaveConfirm}
            confirmLabel={quitLabel}
            cancelLabel={texts.cancel}
            className="-mx-3 h-control rounded-control px-3 text-danger outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:h-touch"
          >
            {quitLabel}
          </ConfirmButton>
        </div>
      </div>
    </div>
  );
}
