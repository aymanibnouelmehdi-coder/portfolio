import { useMemo, useState } from "react";
import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import { ProjectCard } from "../ui/ProjectCard";
import { projects, projectCategories } from "../../data/projects";

export function Projects() {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    if (activeCategory === "all") return projects;
    return projects.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  return (
    <Section id="projects">
      <SectionHeader index="03" label="System archives" title="Slots waiting for real work.">
        The entries below are placeholders. They describe the kind of exercise I intend to publish,
        not work that is already finished. Filters with nothing in them stay empty on purpose.
      </SectionHeader>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        <FilterButton
          active={activeCategory === "all"}
          onClick={() => setActiveCategory("all")}
          label="All"
        />
        {projectCategories.map((category) => (
          <FilterButton
            key={category.id}
            active={activeCategory === category.id}
            onClick={() => setActiveCategory(category.id)}
            label={category.title}
          />
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 rounded-md border border-dashed border-line-strong py-10 text-center text-sm text-muted">
          Nothing filed under this category yet.
        </p>
      ) : (
        <div className="mt-10 space-y-5">
          {filtered.map((project, index) => (
            <ProjectCard
              key={project.id}
              index={index + 1}
              title={project.title}
              description={project.description}
              objective={project.problem}
              approach={project.solution}
              outcomes={project.whatILearned}
              techStack={project.techStack}
              links={project.links}
              status={project.status}
              placeholder={project.placeholder}
            />
          ))}
        </div>
      )}
    </Section>
  );
}

function FilterButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.1em] transition-colors ${
        active
          ? "border-accent bg-accent/10 text-accent"
          : "border-line-strong text-muted hover:border-accent/60 hover:text-fg"
      }`}
    >
      {label}
    </button>
  );
}
