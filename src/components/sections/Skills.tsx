import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import { SkillCard } from "../ui/SkillCard";
import { Panel } from "../ui/Panel";
import { MetaLabel } from "../ui/MetaLabel";
import { skillCategories } from "../../data/skills";

export function Skills() {
  const active = skillCategories.filter((category) => category.skills.length > 0);
  const upcoming = skillCategories.filter((category) => category.skills.length === 0);

  return (
    <Section id="skills">
      <SectionHeader index="02" label="Technical matrix" title="Honest levels, not a badge wall.">
        Labels stay conservative. A skill appears here only when I have actually used it.
      </SectionHeader>

      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
        Scale · learning → familiar → intermediate → proficient
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {active.map((category, i) => (
          <Panel key={category.id} as="section" labelledBy={`skills-${category.id}`} className="flex flex-col">
            <>
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <MetaLabel tone="accent">M{String(i + 1).padStart(2, "0")}</MetaLabel>
                  <h3 id={`skills-${category.id}`} className="mt-1.5 text-xl font-medium text-fg">
                    {category.title}
                  </h3>
                </div>
                <p className="max-w-[11rem] text-right text-xs leading-snug text-faint">{category.description}</p>
              </div>
              <ul>
                {category.skills.map((skill) => (
                  <SkillCard
                    key={skill.name}
                    name={skill.name}
                    description={skill.description}
                    proficiency={skill.proficiency}
                  />
                ))}
              </ul>
            </>
          </Panel>
        ))}
      </div>

      {upcoming.length > 0 && (
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted">
          {upcoming.map((category) => category.title).join(" and ")} is the direction I am preparing
          for. I am not listing tools or claiming a level until the work is real.
        </p>
      )}
    </Section>
  );
}
