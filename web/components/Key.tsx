/** Properties of the key. */
interface KeyProps {
  children: string;
  className?: string;
}

/** Name of a key next to the action that it runs. Screen readers skip it. */
export function Key({ children, className = "" }: KeyProps) {
  return (
    <kbd aria-hidden className={`ui-key max-md:hidden ${className}`}>
      {children}
    </kbd>
  );
}
