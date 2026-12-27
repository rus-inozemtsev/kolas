/** Renders the text in the place of the main button of a product that is not released yet. */
export function ComingSoon({ className }: { className: string }) {
  return (
    <p
      className={`w-fit rounded-lg border border-foreground/25 px-4 py-2 font-semibold ${className}`}
    >
      Coming soon
    </p>
  );
}
