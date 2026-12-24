/**
 * @see https://swr.vercel.app/docs/data-fetching
 */
"use client";

import useSWR from "swr";
import { ActionForm } from "@/components/ActionForm";
import { Modal, ModalHeader } from "@/components/Modal";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import type { Team } from "@/lib/types";
import { UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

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
      <ModalHeader closeLabel={texts.close} onClose={onClose}>
        {texts.inviteTitle}
      </ModalHeader>
      <ActionForm
        texts={texts}
        className="flex flex-col gap-5 p-5"
        onSubmit={async () => {
          const { data } = await send<Team>("POST", path);
          await onJoin(data.id);
        }}
      >
        {(isPending) => (
          <>
            <p
              className={
                error
                  ? "text-danger"
                  : "text-2xl font-semibold tracking-tight break-words"
              }
            >
              {error
                ? errorText(texts, error instanceof ApiError ? error.code : "")
                : (team?.name ?? texts.loading)}
            </p>
            <div className="flex items-center gap-2">
              {team && (
                <button
                  type="submit"
                  autoFocus
                  disabled={isPending}
                  className={UI_PRIMARY}
                >
                  {texts.join}
                </button>
              )}
              <button type="button" onClick={onClose} className={UI_SECONDARY}>
                {texts.close}
              </button>
            </div>
          </>
        )}
      </ActionForm>
    </Modal>
  );
}
