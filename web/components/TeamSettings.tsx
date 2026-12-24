/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { X } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { Avatar } from "@/components/Avatar";
import { ConfirmButton } from "@/components/ConfirmButton";
import { InviteLink } from "@/components/InviteLink";
import { PanelHeader } from "@/components/PanelHeader";
import { TeamForm } from "@/components/TeamForm";
import {
  deleteTeam,
  leaveTeam,
  removeMember,
  renameTeam,
} from "@/lib/team-actions";
import { type Member, memberName, type Team } from "@/lib/types";

/** Properties of the settings. */
interface TeamSettingsProps {
  team: Team;
  members: Member[];
}

/** Members of a team, the invitation and the settings for the owner. */
export function TeamSettings({ team, members }: TeamSettingsProps) {
  const { account, texts } = useApp();
  const isOwner = team.role === "owner";
  const quitLabel = isOwner ? texts.deleteTeam : texts.leave;
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <PanelHeader team={team} title={texts.teamSettings} />
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-10 md:py-10">
        <div className="ui-settings max-w-xl">
          <section>
            <h2 className="text-sm">{texts.members}</h2>
            <ul className="w-full divide-y divide-line rounded-control border border-line bg-card">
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
                        action={() =>
                          removeMember(texts, team.id, member.userId)
                        }
                        title={`${texts.remove}: ${name}`}
                        text={texts.removeMember}
                        confirmLabel={texts.remove}
                        cancelLabel={texts.cancel}
                        label={`${texts.remove}: ${name}`}
                        className="ui-button ui-button-quiet ui-button-icon"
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
            <section>
              <h2 className="text-sm">{texts.inviteSection}</h2>
              <p className="text-muted">{texts.inviteHint}</p>
              <InviteLink teamId={team.id} />
            </section>
          )}
          {isOwner && (
            <section>
              <TeamForm
                action={(_, form) => renameTeam(texts, team.id, form)}
                label={texts.name}
                name={team.name}
                submitLabel={texts.save}
              />
            </section>
          )}
          <section>
            <div>
              <ConfirmButton
                action={
                  isOwner
                    ? () => deleteTeam(texts, team.id)
                    : () => leaveTeam(texts, team.id, account.id)
                }
                title={`${quitLabel}: ${team.name}`}
                text={isOwner ? texts.deleteTeamConfirm : texts.leaveConfirm}
                confirmLabel={quitLabel}
                cancelLabel={texts.cancel}
                className="ui-button ui-button-quiet -mx-3 text-danger"
              >
                {quitLabel}
              </ConfirmButton>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
