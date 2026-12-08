import { profile } from "../../data/profile";
import { timelineByCategory } from "../../data/timeline";
import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import { Panel } from "../ui/Panel";
import { MetaLabel } from "../ui/MetaLabel";
import { StatusDot } from "../ui/StatusDot";

const phases = [
  { key: "completed", index: "01", title: "Completed", tone: "teal", items: timelineByCategory.completed },
  {
    key: "currently-learning",
    index: "02",
    title: "In progress",
    tone: "amber",
    items: timelineByCategory["currently-learning"],
  },
  { key: "next-goals", index: "03", title: "Next", tone: "idle", items: timelineByCategory["next-goals"] },
  {
    key: "future-specialization",
    index: "04",
    title: "Later",
    tone: "idle",
    items: timelineByCategory["future-specialization"],
  },
] as const;

export function About() {
  const education = profile.about.education;

  return (
    <Section id="about">
      <div className="grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader index="01" label="User profile" title="Foundations first, security after.">
            I am studying the systems I eventually want to protect — not collecting tools ahead of that.
          </SectionHeader>
          <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-muted">
            {profile.about.journey.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <Panel>
            <MetaLabel tone="accent">Motivation</MetaLabel>
            <blockquote className="mt-3 text-xl font-medium leading-snug text-fg md:text-2xl">
              {profile.about.whyCybersecurity}
            </blockquote>
          </Panel>

          <div className="grid gap-5 md:grid-cols-2">
            <Panel>
              <MetaLabel>Long-term objectives</MetaLabel>
              <ol className="mt-4 space-y-3">
                {profile.about.longTerm.map((item, index) => (
                  <li key={item} className="grid grid-cols-[1.75rem_1fr] gap-2 text-sm leading-relaxed text-muted">
                    <span className="font-mono text-xs text-accent">0{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </Panel>

            <Panel>
              <MetaLabel>Academic background</MetaLabel>
              <p className="mt-4 text-fg">{education.degree}</p>
              <p className="mt-1 text-sm text-muted">
                {education.institution} · {education.period}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Coursework so far: {education.subjects.join(", ")}.
              </p>
              <p className="mt-3 text-sm text-faint">Placeholder — {education.achievements[0]}</p>
            </Panel>
          </div>
        </div>
      </div>

      <div className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <MetaLabel tone="accent">Roadmap</MetaLabel>
            <h3 className="mt-2 text-3xl font-medium tracking-tight text-fg">A working roadmap</h3>
          </div>
          <p className="max-w-xs text-sm text-muted sm:text-right">
            What is done, what is open on the desk, and what waits until the basics are solid.
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {phases.map((phase) => (
            <Panel key={phase.key}>
              <p className="flex items-center gap-2">
                <StatusDot tone={phase.tone} />
                <MetaLabel as="span" tone={phase.tone === "amber" ? "amber" : phase.tone === "teal" ? "accent" : "faint"}>
                  {phase.index} {phase.title}
                </MetaLabel>
              </p>
              <ul className="mt-4 space-y-4">
                {phase.items.map((item) => (
                  <li key={item.id}>
                    <p className="text-sm font-medium text-fg">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      </div>
    </Section>
  );
}
