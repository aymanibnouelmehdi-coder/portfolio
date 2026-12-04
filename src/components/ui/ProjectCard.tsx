import { ArrowUpRight } from "lucide-react";

interface ProjectCardProps {
  index: number;
  title: string;
  description: string;
  techStack: string[];
  placeholder?: boolean;
  links?: {
    github?: string;
    demo?: string;
    video?: string;
  };
  status?: string;
}

const statusLabel: Record<string, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  planned: "Planned",
};

export function ProjectCard({
  index,
  title,
  description,
  techStack,
  placeholder,
  links,
  status,
}: ProjectCardProps) {
  const github = links?.github?.trim();
  const demo = links?.demo?.trim();
  const label = status ? statusLabel[status] ?? status : "";

  return (
    <article className="grid gap-4 border-t border-line py-8 md:grid-cols-12 md:gap-8">
      <p className="font-mono text-xs text-faint md:col-span-1">
        {String(index).padStart(2, "0")}
      </p>
      <div className="md:col-span-7">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-serif text-2xl font-medium text-fg md:text-[1.7rem]">{title}</h3>
          {placeholder && (
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              Placeholder
            </span>
          )}
        </div>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-3 md:col-span-4 md:items-end md:text-right">
        {label && <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">{label}</p>}
        {techStack.length > 0 && (
          <p className="text-sm text-fg">{techStack.join(" · ")}</p>
        )}
        <div className="flex flex-wrap gap-4 md:justify-end">
          {github ? (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-fg underline decoration-line underline-offset-4 hover:text-accent"
            >
              Code <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : (
            <p className="text-sm text-faint">Repository not linked yet</p>
          )}
          {demo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-fg underline decoration-line underline-offset-4 hover:text-accent"
            >
              Demo <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
