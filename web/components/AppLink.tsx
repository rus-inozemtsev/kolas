import type { ComponentProps, MouseEvent } from "react";
import { navigate } from "@/lib/address";

/** Properties of the link. */
interface AppLinkProps extends ComponentProps<"a"> {
  href: string;
  /** Replaces the current address in the history. */
  isReplaced?: boolean;
}

/**
 * Link between the screens of the working part.
 *
 * - opens the address from the data on the device, without a request to the server
 * - leaves the clicks that open a new tab to the browser
 */
export function AppLink({ href, isReplaced, ...props }: AppLinkProps) {
  const open = (event: MouseEvent) => {
    const isPlain =
      event.button === 0 &&
      !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
    if (isPlain) {
      event.preventDefault();
      navigate(href, isReplaced);
    }
  };
  return <a href={href} onClick={open} {...props} />;
}
