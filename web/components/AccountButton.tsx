/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronsUpDown } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { Avatar } from "@/components/Avatar";

/** Identifier of the menu of the account. */
export const ACCOUNT_ID = "account";

/** Properties of the button. */
interface AccountButtonProps {
  /** Shows the name next to the circle, in the width of the sidebar. */
  isRow?: boolean;
}

/** Button with the user that opens the menu of the account. */
export function AccountButton({ isRow = false }: AccountButtonProps) {
  const { texts, account } = useApp();
  const name = account.name?.trim() || account.email || texts.account;
  return (
    <button
      type="button"
      popoverTarget={ACCOUNT_ID}
      data-hint=""
      aria-label={`${texts.account}: ${name}`}
      className={
        isRow
          ? "flex h-touch shrink-0 items-center gap-2.5 rounded-control px-2 text-left outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 not-compact:focus-visible:ring-inset pointer-coarse:focus-visible:ring-inset compact:mt-auto compact:size-8 compact:justify-center compact:rounded-full compact:px-0 compact:pointer-coarse:size-touch"
          : "flex shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:size-touch pointer-coarse:items-center pointer-coarse:justify-center"
      }
    >
      <Avatar name={name} isMe isLarge />
      {isRow && (
        <>
          <span data-caption className="min-w-0 truncate compact:hidden">
            {name}
          </span>
          <ChevronsUpDown
            aria-hidden
            className="ml-auto size-4 shrink-0 text-faint compact:hidden"
          />
        </>
      )}
    </button>
  );
}
