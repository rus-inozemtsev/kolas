/**
 * @see https://react.dev/reference/react/useTransition
 */
"use client";

import { useState, useTransition } from "react";
import { CopyButton } from "@/components/CopyButton";
import { createInvite, revokeInvite } from "@/lib/actions";
import { UI_FIELD, UI_SECONDARY } from "@/lib/ui";

/** Properties of the invitation. */
interface InviteLinkProps {
  teamId: string;
  texts: {
    invite: string;
    revoke: string;
    revoked: string;
    copy: string;
    copied: string;
  };
}

/** Buttons that create an invitation, show its link and revoke it. */
export function InviteLink({ teamId, texts }: InviteLinkProps) {
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  const create = () =>
    startTransition(async () => {
      const { value = "", error = "" } = await createInvite(teamId);
      setLink(value);
      setNotice(error);
    });

  const revoke = () =>
    startTransition(async () => {
      const { error } = await revokeInvite(teamId);
      setLink("");
      setNotice(error ?? texts.revoked);
    });

  return (
    <div className="flex flex-col gap-3">
      {link && (
        <div className="flex items-center gap-1">
          <input
            readOnly
            autoFocus
            value={link}
            aria-label={texts.invite}
            onFocus={(event) => event.target.select()}
            className={UI_FIELD}
          />
          <CopyButton
            value={link}
            label={texts.copy}
            copiedLabel={texts.copied}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={create}
          className={UI_SECONDARY}
        >
          {texts.invite}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={revoke}
          className="h-control rounded-control px-3 text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:h-touch"
        >
          {texts.revoke}
        </button>
      </div>
      <p role="status" className="text-muted empty:hidden">
        {notice}
      </p>
    </div>
  );
}
