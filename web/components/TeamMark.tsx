/** Square with the first letter of the name of a team. */
export function TeamMark({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-400 text-xs font-bold text-neutral-950"
    >
      {[...name.trim()][0]?.toUpperCase()}
    </span>
  );
}
