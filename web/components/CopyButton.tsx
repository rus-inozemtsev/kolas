/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { UI_ICON } from "@/lib/ui";

/** Properties of the button. */
interface CopyButtonProps {
  /** Returns the text, which depends on the browser. */
  value: () => string;
  label: string;
  copiedLabel: string;
}

/** Button that copies a link and then shows a check mark. */
export function CopyButton({ value, label, copiedLabel }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const text = isCopied ? copiedLabel : label;
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value());
        setIsCopied(true);
      }}
      onBlur={() => setIsCopied(false)}
      aria-label={text}
      title={text}
      className={UI_ICON}
    >
      {isCopied ? (
        <Check aria-hidden className="size-4" />
      ) : (
        <Link2 aria-hidden className="size-4" />
      )}
    </button>
  );
}
