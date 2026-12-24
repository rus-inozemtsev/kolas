/**
 * @see https://react.dev/reference/react/useTransition
 */
import { useState, useTransition } from "react";
import { useApp } from "@/components/AppContext";
import { CopyButton } from "@/components/CopyButton";
import { createInvite, revokeInvite } from "@/lib/team-actions";

/** Buttons that create an invitation, show its link and revoke it. */
export function InviteLink({ teamId }: { teamId: string }) {
  const { texts } = useApp();
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  const create = () =>
    startTransition(async () => {
      const { value = "", error = "" } = await createInvite(texts, teamId);
      setLink(value);
      setNotice(error);
    });

  const revoke = () =>
    startTransition(async () => {
      const { error } = await revokeInvite(texts, teamId);
      setLink("");
      setNotice(error ?? texts.revoked);
    });

  return (
    <div className="flex w-full flex-col gap-3">
      {link && (
        <div className="flex items-center gap-1">
          <input
            readOnly
            autoFocus
            value={link}
            aria-label={texts.invite}
            onFocus={(event) => event.target.select()}
            className="ui-field"
          />
          <CopyButton
            value={() => link}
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
          className="ui-button ui-button-secondary"
        >
          {texts.invite}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={revoke}
          className="ui-button ui-button-quiet"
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
