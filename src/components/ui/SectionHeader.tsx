export function SectionHeader({
  index,
  label,
  title,
  children,
}: {
  index: string;
  label: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="max-w-2xl">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
        {index} — {label}
      </p>
      <h2 className="mt-3 text-balance font-serif text-4xl font-medium leading-[1.05] text-fg md:text-5xl">
        {title}
      </h2>
      {children ? (
        <div className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-[17px]">
          {children}
        </div>
      ) : null}
    </header>
  );
}
