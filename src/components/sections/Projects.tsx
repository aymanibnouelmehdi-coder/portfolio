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
      <SectionHeader index="03" label="Projects" title="Slots waiting for real work.">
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
        <p className="mt-10 border-t border-line py-10 text-sm text-muted">
          Nothing filed under this category yet.
        </p>
      ) : (
        <div className="mt-10 border-b border-line">
          {filtered.map((project, index) => (
            <ProjectCard
              key={project.id}
              index={index + 1}
              title={project.title}
              description={project.description}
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
      className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors ${
        active
          ? "border-fg bg-fg text-canvas"
          : "border-line text-muted hover:border-fg/30 hover:text-fg"
      }`}
    >
      {label}
    </button>
  );
}
