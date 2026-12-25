/**
 * @see https://v2.tauri.app/learn/window-customization/#manual-implementation-of-data-tauri-drag-region
 */

/** Properties of the header. */
interface WindowHeaderProps {
  /** Tells whether the header belongs to the sidebar and has its width. */
  isInSidebar?: boolean;
}

/**
 * Header of the window of the Mac app: the space for the system buttons and the name.
 *
 * - moves the window
 * - gives its place to the header of the sidebar on the screens that have one
 * - hides the name in the narrow sidebar
 * - is absent in the browser
 */
export function WindowHeader({ isInSidebar = false }: WindowHeaderProps) {
  return (
    <div
      className={`hidden desktop:block ${isInSidebar ? "-mx-2 compact:-mb-1" : "with-sidebar:hidden"}`}
    >
      <div className="window-header" data-tauri-drag-region>
        <span
          className={`window-name ${isInSidebar ? "compact:hidden" : ""}`}
          data-tauri-drag-region
        >
          Kolas
        </span>
      </div>
    </div>
  );
}
