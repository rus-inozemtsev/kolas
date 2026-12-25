/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { PanelLeft } from "lucide-react";
import { useApp } from "@/components/AppContext";
import {
  SIDEBAR_BUTTON_ID,
  toggleSidebar,
  useSidebarCompact,
} from "@/lib/sidebar";

/** Button that makes the sidebar narrow or wide. */
export function SidebarToggle() {
  const { texts } = useApp();
  const isCompact = useSidebarCompact();
  return (
    <button
      type="button"
      id={SIDEBAR_BUTTON_ID}
      data-key="⌘KeyB"
      data-hint="⌘B"
      aria-label={isCompact ? texts.widePanel : texts.compactPanel}
      aria-expanded={!isCompact}
      onClick={toggleSidebar}
      className="ui-button ui-button-quiet ui-button-icon"
    >
      <PanelLeft aria-hidden className="size-4" />
    </button>
  );
}
