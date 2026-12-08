export function Section({
  id,
  children,
  className = "",
  small = false,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  small?: boolean;
}) {
  return (
    <section id={id} className={`relative scroll-mt-24 py-20 md:py-28 ${className}`}>
      {/* Section separator: a hairline with a short teal tick at the content edge. */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-px bg-line" />
        <div className="absolute top-0 h-px w-16 bg-accent" />
      </div>
      <div className={`${small ? "max-w-3xl" : "max-w-6xl"} mx-auto px-5 sm:px-8`}>{children}</div>
    </section>
  );
}
