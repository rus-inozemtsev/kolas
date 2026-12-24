/** Background colors of the avatars. */
const COLORS = [
  "bg-red-700",
  "bg-amber-700",
  "bg-emerald-800",
  "bg-sky-800",
  "bg-neutral-700",
  "bg-rose-900",
];

/**
 * Chooses a color for an identifier.
 *
 * - sums the codes of its characters
 * - returns the color at the resulting position
 */
function pickColor(id: string): string {
  const sum = [...id].reduce(
    (total, character) => total + (character.codePointAt(0) ?? 0),
    0,
  );
  return COLORS[sum % COLORS.length];
}

/** Returns the first letters of the first two words. */
function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();
}

/** Properties of the avatar. */
interface AvatarProps {
  id: string;
  name: string;
  className?: string;
}

/** Circle with the initials of a member. */
export function Avatar({ id, name, className = "" }: AvatarProps) {
  return (
    <span
      title={name}
      className={`relative inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[0.625rem] font-bold text-white ${pickColor(id)} ${className}`}
    >
      <span aria-hidden>{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
