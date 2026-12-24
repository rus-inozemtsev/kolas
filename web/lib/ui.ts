/** Styles of the main button of the tool. */
export const UI_PRIMARY =
  "inline-flex h-control shrink-0 items-center justify-center gap-2 rounded-control bg-foreground px-3 font-semibold whitespace-nowrap text-background outline-none hover:bg-foreground/85 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of a secondary button of the tool. */
export const UI_SECONDARY =
  "inline-flex h-control shrink-0 items-center justify-center gap-2 rounded-control border border-line bg-card px-3 font-medium whitespace-nowrap outline-none hover:border-field focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles that turn the main button into a button of a deletion. */
export const UI_DANGER = "bg-danger! hover:bg-danger/85!";

/** Styles of a square button with an icon. */
export const UI_ICON =
  "inline-flex size-8 shrink-0 pointer-coarse:size-touch items-center justify-center rounded-control text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of an input field of the tool. */
export const UI_FIELD =
  "h-control w-full min-w-0 rounded-control border border-field bg-card px-3 outline-none placeholder:text-muted focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:h-touch pointer-coarse:text-base";

/** Styles of an item of a menu or a side list. */
export const UI_ITEM =
  "flex w-full items-center gap-2.5 rounded-control px-2 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-selected pointer-coarse:min-h-touch";

/** Styles of a message at the bottom of the window. */
export const UI_NOTICE =
  "fixed inset-x-4 bottom-4 mx-auto flex w-fit max-w-dialog items-center gap-3 rounded-panel border border-line bg-surface py-2 pr-2 pl-4 text-sm shadow-xl max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))]";
