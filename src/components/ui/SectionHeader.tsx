import { MetaLabel } from "./MetaLabel";

/** `index` is the section number, `label` its laboratory name (e.g. "Technical Matrix"). */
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
    <header>
      <div className="flex items-center gap-3">
        <MetaLabel tone="accent">{index}</MetaLabel>
        <MetaLabel>{label}</MetaLabel>
        <span aria-hidden="true" className="h-px max-w-24 flex-1 bg-line-strong" />
      </div>
      <h2 className="mt-4 max-w-2xl text-balance text-4xl font-medium leading-[1.08] tracking-tight text-fg md:text-5xl">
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
