/**
 * @see https://swr.vercel.app/docs/data-fetching
 */
"use client";

import useSWR from "swr";
import { ActionForm } from "@/components/ActionForm";
import { Modal } from "@/components/Modal";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import { PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import type { Team } from "@/lib/types";

/** Properties of the invitation window. */
interface InviteDialogProps {
  token: string;
  texts: AppMessages;
  onJoin: (teamId: string) => Promise<void>;
  onClose: () => void;
}

/** Window that offers to join the team of an invitation. */
export function InviteDialog({
  token,
  texts,
  onJoin,
  onClose,
}: InviteDialogProps) {
  const path = `/api/invites/${encodeURIComponent(token)}`;
  const { data: team, error } = useSWR<Pick<Team, "name">>(path, load, {
    shouldRetryOnError: false,
  });
  return (
    <Modal title={texts.inviteTitle} onClose={onClose}>
      <ActionForm
        texts={texts}
        className="flex flex-col gap-5"
        onSubmit={async () => {
          const { data } = await send<Team>("POST", path);
          await onJoin(data.id);
        }}
      >
        {(isPending) => (
          <>
            <h2 className="text-2xl">{texts.inviteTitle}</h2>
            <p className={error ? "text-danger" : "text-xl"}>
              {error
                ? errorText(texts, error instanceof ApiError ? error.code : "")
                : (team?.name ?? texts.loading)}
            </p>
            <div className="flex items-center gap-5">
              {team && (
                <button
                  type="submit"
                  disabled={isPending}
                  className={PRIMARY_BUTTON}
                >
                  {texts.join}
                </button>
              )}
              <button type="button" onClick={onClose} className={TEXT_BUTTON}>
                {texts.close}
              </button>
            </div>
          </>
        )}
      </ActionForm>
    </Modal>
  );
}
