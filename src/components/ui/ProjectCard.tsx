import { motion } from "framer-motion";
import { ExternalLink, GitBranch } from "lucide-react";

interface ProjectCardProps {
  title: string;
  description: string;
  techStack: string[];
  links?: {
    github?: string;
    demo?: string;
  };
  status?: string;
}

export function ProjectCard({ title, description, techStack, links, status }: ProjectCardProps) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="card card-hover group rounded-2xl p-6 flex flex-col h-full"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight leading-snug">{title}</h3>
        {status && (
          <span className="shrink-0 rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-wide text-slate-400">
            {status}
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400 flex-1">{description}</p>

      {techStack.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-white/[0.04] border border-white/10 px-2.5 py-1 text-[11px] font-mono text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-center gap-3">
        {links?.github && (
          <a
            href={links.github || "#"}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-cyan-400 transition"
            target="_blank"
            rel="noreferrer"
          >
            <GitBranch className="h-4 w-4" />
            Code
          </a>
        )}
        {links?.demo && (
          <a
            href={links.demo || "#"}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-cyan-400 transition"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink className="h-4 w-4" />
            Demo
          </a>
        )}
      </div>
    </motion.article>
  );
}
