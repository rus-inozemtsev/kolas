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
  name: string;
  /** Highlights the user of the page. */
  isMe?: boolean;
  className?: string;
}

/** Circle with the initials of a member. */
export function Avatar({ name, isMe, className = "" }: AvatarProps) {
  return (
    <span
      title={name}
      className={`relative inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tracking-tight ${isMe ? "bg-foreground text-background" : "bg-line text-foreground"} ${className}`}
    >
      <span aria-hidden>{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
