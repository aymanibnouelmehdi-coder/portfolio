interface SkillCardProps {
  name: string;
  description: string;
  proficiency: string;
}

export function SkillCard({ name, description, proficiency }: SkillCardProps) {
  return (
    <li className="grid gap-2 border-b border-line py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
      <div>
        <h3 className="text-base font-medium text-fg">{name}</h3>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent sm:pt-1">
        {proficiency}
      </p>
    </li>
  );
}
