/**
 * @see https://v2.tauri.app/learn/window-customization/#manual-implementation-of-data-tauri-drag-region
 */

/**
 * Header of the window of the Mac app: the space for the system buttons and the name.
 *
 * - takes the whole width of the window
 * - moves the window
 * - is absent in the browser
 */
export function WindowHeader() {
  return (
    <div className="hidden desktop:block">
      <div className="window-header" data-tauri-drag-region>
        <span className="window-name" data-tauri-drag-region>
          Kolas
        </span>
      </div>
    </div>
  );
}
