import { ArrowUpRight } from "lucide-react";
import { MetaLabel } from "./MetaLabel";
import { Panel } from "./Panel";
import { StatusDot } from "./StatusDot";

interface ProjectCardProps {
  index: number;
  title: string;
  description: string;
  objective?: string;
  approach?: string;
  outcomes?: string[];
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

const linkClass =
  "inline-flex items-center gap-1 text-sm text-fg underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent";

export function ProjectCard({
  index,
  title,
  description,
  objective,
  approach,
  outcomes = [],
  techStack,
  placeholder,
  links,
  status,
}: ProjectCardProps) {
  const github = links?.github?.trim();
  const demo = links?.demo?.trim();
  const label = status ? statusLabel[status] ?? status : "";

  return (
    <Panel as="article" className="grid gap-6 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <MetaLabel tone="accent">Archive {String(index).padStart(2, "0")}</MetaLabel>
          {label && (
            <span className="inline-flex items-center gap-2">
              <StatusDot tone={status === "completed" ? "teal" : "amber"} />
              <MetaLabel tone="faint">{label}</MetaLabel>
            </span>
          )}
          {placeholder && <MetaLabel tone="amber">Placeholder</MetaLabel>}
        </div>
        <h3 className="mt-3 text-2xl font-medium tracking-tight text-fg md:text-[1.7rem]">{title}</h3>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{description}</p>
        {techStack.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
            {techStack.map((tech) => (
              <li
                key={tech}
                className="rounded border border-line-strong px-2 py-0.5 font-mono text-xs text-fg"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}
      </div>

      <dl className="space-y-4 border-t border-line pt-5 md:col-span-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
        {objective && (
          <div>
            <MetaLabel as="dt">Objective</MetaLabel>
            <dd className="mt-1.5 text-sm leading-relaxed text-fg">{objective}</dd>
          </div>
        )}
        {approach && (
          <div>
            <MetaLabel as="dt">Approach</MetaLabel>
            <dd className="mt-1.5 text-sm leading-relaxed text-fg">{approach}</dd>
          </div>
        )}
        <div>
          <MetaLabel as="dt">Results</MetaLabel>
          <dd className="mt-1.5 text-sm leading-relaxed text-fg">
            {outcomes.length > 0 ? (
              <ul className="list-inside list-disc space-y-1 marker:text-accent">
                {outcomes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <span className="text-muted">None yet. The work has not been published.</span>
            )}
          </dd>
        </div>
        <div className="flex flex-wrap gap-4 pt-1">
          {github ? (
            <a href={github} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Code <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : (
            <p className="text-sm text-faint">Repository not linked yet</p>
          )}
          {demo && (
            <a href={demo} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Demo <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </dl>
    </Panel>
  );
}
