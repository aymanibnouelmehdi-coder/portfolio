/** Technical metadata label: small, mono, uppercase. */
export function MetaLabel({
  children,
  tone = "faint",
  className = "",
  as: Tag = "p",
}: {
  children: React.ReactNode;
  tone?: "faint" | "accent" | "amber" | "fg";
  className?: string;
  as?: "p" | "span" | "h3" | "dt" | "dd";
}) {
  const color = { faint: "text-faint", accent: "text-accent", amber: "text-accent-2", fg: "text-fg" }[tone];
  return (
    <Tag className={`font-mono text-[11px] uppercase tracking-[0.16em] ${color} ${className}`}>
      {children}
    </Tag>
  );
}
