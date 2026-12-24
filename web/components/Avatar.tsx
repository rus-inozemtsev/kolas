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
      title={name}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isLarge ? "size-7" : "size-5"} ${isMe ? "bg-foreground text-background" : "bg-neutral-200 text-neutral-900 app-dark:bg-neutral-700 app-dark:text-neutral-100"} ${className}`}
    >
      <span aria-hidden>{text}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
