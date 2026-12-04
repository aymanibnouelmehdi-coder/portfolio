import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import { SkillCard } from "../ui/SkillCard";
import { skillCategories } from "../../data/skills";

export function Skills() {
  const active = skillCategories.filter((category) => category.skills.length > 0);
  const upcoming = skillCategories.filter((category) => category.skills.length === 0);

  return (
    <Section id="skills">
      <SectionHeader index="02" label="Skills" title="Honest levels, not a badge wall.">
        Labels stay conservative. A skill appears here only when I have actually used it.
      </SectionHeader>

      <div className="mt-12 space-y-12">
        {active.map((category) => (
          <section key={category.id} aria-labelledby={`skills-${category.id}`}>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <h3 id={`skills-${category.id}`} className="font-serif text-2xl text-fg">
                {category.title}
              </h3>
              <p className="text-sm text-faint">{category.description}</p>
            </div>
            <ul className="border-t border-line">
              {category.skills.map((skill) => (
                <SkillCard
                  key={skill.name}
                  name={skill.name}
                  description={skill.description}
                  proficiency={skill.proficiency}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>

      {upcoming.length > 0 && (
        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted">
          {upcoming.map((category) => category.title).join(" and ")} is the direction I am preparing
          for. I am not listing tools or claiming a level until the work is real.
        </p>
      )}
    </Section>
  );
}
