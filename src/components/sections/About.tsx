import { profile } from "../../data/profile";
import { timelineByCategory } from "../../data/timeline";
import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";

const phases = [
  { key: "completed", index: "01", title: "Completed", items: timelineByCategory.completed },
  {
    key: "currently-learning",
    index: "02",
    title: "In progress",
    items: timelineByCategory["currently-learning"],
  },
  { key: "next-goals", index: "03", title: "Next", items: timelineByCategory["next-goals"] },
  {
    key: "future-specialization",
    index: "04",
    title: "Later",
    items: timelineByCategory["future-specialization"],
  },
] as const;

export function About() {
  const education = profile.about.education;

  return (
    <Section id="about">
      <div className="grid items-start gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader index="01" label="About" title="Foundations first, security after.">
            I am studying the systems I eventually want to protect — not collecting tools ahead of that.
          </SectionHeader>
          <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-muted">
            {profile.about.journey.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="space-y-10 lg:col-span-7 lg:pt-2">
          <blockquote className="border-l-2 border-accent pl-5 font-serif text-2xl italic leading-snug text-fg md:text-[1.7rem]">
            {profile.about.whyCybersecurity}
          </blockquote>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
              Long-term objectives
            </h3>
            <ol className="mt-4 space-y-3">
              {profile.about.longTerm.map((item, index) => (
                <li key={item} className="grid grid-cols-[2rem_1fr] gap-2 text-sm leading-relaxed text-muted">
                  <span className="font-mono text-xs text-accent">0{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
              Academic background
            </h3>
            <p className="mt-3 text-fg">{education.degree}</p>
            <p className="mt-1 text-sm text-muted">
              {education.institution} · {education.period}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Coursework so far: {education.subjects.join(", ")}.
            </p>
            <p className="mt-3 text-sm text-faint">
              Placeholder — {education.achievements[0]}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 border-t border-line pt-10">
        <div className="flex items-end justify-between gap-4">
          <h3 className="font-serif text-3xl font-medium text-fg">A working roadmap</h3>
          <p className="hidden max-w-xs text-right text-sm text-muted sm:block">
            What is done, what is open on the desk, and what waits until the basics are solid.
          </p>
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {phases.map((phase) => (
            <div key={phase.key}>
              <p className="font-mono text-[11px] text-accent">
                {phase.index} {phase.title}
              </p>
              <ul className="mt-4 space-y-4">
                {phase.items.map((item) => (
                  <li key={item.id}>
                    <p className="text-sm font-medium text-fg">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
