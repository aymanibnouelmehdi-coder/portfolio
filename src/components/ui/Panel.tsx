/** Graphite surface with a fine border and small corner ticks. The basic card of the lab. */
export function Panel({
  children,
  className = "",
  as: Tag = "div",
  interactive = false,
  labelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article" | "li" | "section";
  interactive?: boolean;
  labelledBy?: string;
}) {
  return (
    <Tag
      aria-labelledby={labelledBy}
      className={`relative rounded-md border border-line bg-surface/70 p-5 sm:p-6 ${
        interactive ? "transition-colors hover:border-accent/50 hover:bg-surface" : ""
      } ${className}`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -left-px -top-px h-2.5 w-2.5 rounded-tl-md border-l border-t border-accent/70" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 rounded-br-md border-b border-r border-accent/70" />
      {children}
    </Tag>
  );
}
