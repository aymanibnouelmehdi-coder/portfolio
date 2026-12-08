import { MetaLabel } from "./MetaLabel";

const LEVELS = ["Currently Learning", "Familiar With", "Intermediate", "Proficient"];

/** Level meter: four segments, always read together with the text label. */
function LevelMeter({ level }: { level: number }) {
  const learning = level === 1;
  return (
    <span aria-hidden="true" className="flex gap-1">
      {LEVELS.map((name, i) => (
        <span
          key={name}
          className={`h-1 w-4 rounded-full ${
            i < level ? (learning ? "bg-accent-2" : "bg-accent") : "bg-line-strong"
          }`}
        />
      ))}
    </span>
  );
}

interface SkillCardProps {
  name: string;
  description: string;
  proficiency: string;
}

export function SkillCard({ name, description, proficiency }: SkillCardProps) {
  const level = Math.max(1, LEVELS.indexOf(proficiency) + 1);
  return (
    <li className="border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="text-base font-medium text-fg">{name}</h4>
        <MetaLabel as="span" tone={level === 1 ? "amber" : "accent"} className="shrink-0">
          {proficiency}
        </MetaLabel>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
      <div className="mt-2.5">
        <LevelMeter level={level} />
      </div>
    </li>
  );
}
