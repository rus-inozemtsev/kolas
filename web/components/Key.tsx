/** Name of a key next to the action that it runs. Screen readers skip it. */
export function Key({ children }: { children: string }) {
  return (
    <kbd
      aria-hidden
      className="rounded border border-current/20 font-sans px-1.5 py-0.5 text-xs leading-none font-medium opacity-60 max-md:hidden"
    >
      {children}
    </kbd>
  );
}
