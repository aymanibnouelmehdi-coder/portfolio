import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Section } from "../ui/Section";
import { ProjectCard } from "../ui/ProjectCard";
import { projects, projectCategories } from "../../data/projects";
import * as Icons from "lucide-react";

export function Projects() {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filteredProjects = useMemo(() => {
    if (activeCategory === "all") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <Section id="projects">
      <div className="mb-12 md:mb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-400 mb-3">Projects</h2>
          <h3 className="text-3xl md:text-4xl font-bold tracking-tight">Practical work and learning exercises.</h3>
          <p className="mt-3 text-slate-400 max-w-2xl">Projects document my hands-on progress. Each entry includes the problem, technologies used, and what I learned.</p>
        </motion.div>

        {/* Category filter */}
        <div className="mt-8 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-3.5 py-2 rounded-lg text-sm border transition cursor-pointer ${
              activeCategory === "all"
                ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
            }`}
          >
            All
          </button>
          {projectCategories.map((cat) => {
            const Icon = (Icons as Record<string, any>)[cat.icon] || Icons.Code;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-sm border flex items-center gap-1.5 transition cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                    : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {cat.title}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="card rounded-2xl p-12 text-center">
          <p className="text-slate-500">No projects in this category yet. Projects will be added here as they are completed.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <ProjectCard
                title={project.title}
                description={project.description}
                techStack={project.techStack}
                links={project.links}
                status={project.status}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Add project CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-12 card rounded-2xl p-6 border-dashed border-white/15"
      >
        <p className="text-sm text-slate-400 text-center">
          New projects are added here as I complete them. The data lives in <code className="font-mono text-[11px]">src/data/projects.ts</code> for easy updates.
        </p>
      </motion.div>
    </Section>
  );
}
