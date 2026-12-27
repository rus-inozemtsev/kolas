/** Renders the text in the place of the main button of a product that is not released yet. */
export function ComingSoon({ className }: { className: string }) {
  return (
    <p
      className={`w-fit rounded-full bg-foreground/10 px-3 py-1 text-sm font-semibold ${className}`}
    >
      Coming soon
    </p>
  );
}
