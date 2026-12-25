import { useApp } from "@/components/AppContext";
import { Key } from "@/components/Key";
import { requestSignOut } from "@/components/SignOutDialog";

/** Button that signs the user out. The Mac app shows its keys. */
export function SignOut({ className }: { className: string }) {
  const { texts } = useApp();
  return (
    <button type="button" onClick={requestSignOut} className={className}>
      <span className="mr-auto">{texts.signOut}</span>
      <Key className="not-desktop:hidden">⇧⌘L</Key>
    </button>
  );
}
