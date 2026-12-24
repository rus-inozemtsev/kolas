/** Letters that take more space than the others. */
const WIDE_LETTERS = /[МЖШЩЮФЫДMWQO]/g;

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
  /** Large circle for the lists of people. */
  isLarge?: boolean;
  className?: string;
}

/** Circle with the initials of a member. Two wide letters are smaller, so that they fit in. */
export function Avatar({ name, isMe, isLarge, className = "" }: AvatarProps) {
  const text = initials(name);
  const isWide = (text.match(WIDE_LETTERS)?.length ?? 0) > 1;
  const size = isLarge
    ? `size-7 ${isWide ? "text-[0.625rem]" : "text-xs"}`
    : `size-5 ${isWide ? "text-[0.4375rem]" : "text-[0.5625rem]"}`;
  return (
    <span
      title={name}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${size} ${isMe ? "bg-foreground text-background" : "bg-neutral-200 text-neutral-900 app-dark:bg-neutral-700 app-dark:text-neutral-100"} ${className}`}
    >
      <span aria-hidden>{text}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
