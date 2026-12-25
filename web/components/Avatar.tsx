/** Returns the first letters of the first words. */
function initials(name: string, count: number): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, count)
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();
}

/** Properties of the avatar. */
interface AvatarProps {
  name: string;
  /** Highlights the user of the page. */
  isMe?: boolean;
  /** Large circle with two letters for the lists of people. */
  isLarge?: boolean;
  className?: string;
}

/** Circle with the initials of a member. The small one shows one letter. */
export function Avatar({ name, isMe, isLarge, className = "" }: AvatarProps) {
  const text = initials(name, isLarge ? 2 : 1);
  return (
    <span
      title={isLarge ? undefined : name}
      className={`ui-avatar relative ${isLarge ? "" : "ui-avatar-small"} ${isMe ? "ui-avatar-own" : ""} ${className}`}
    >
      <span aria-hidden>{text}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
