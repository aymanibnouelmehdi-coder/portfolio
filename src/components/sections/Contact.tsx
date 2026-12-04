import { profile } from "../../data/profile";
import { Section } from "../ui/Section";
import { ArrowUpRight, MapPin } from "lucide-react";

export function Contact() {
  const hasEmail = Boolean(profile.email.trim());

  return (
    <Section id="contact" small>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">05 — Contact</p>
      <h2 className="mt-3 font-serif text-4xl font-medium leading-[1.05] text-fg md:text-6xl">
        The useful next step is a message.
      </h2>
      <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-lg">
        {hasEmail
          ? "Email is the direct line. GitHub and LinkedIn are there if you would rather look at the work first."
          : "An email address is not published yet. Until it is, LinkedIn and GitHub are the working ways to reach me."}
      </p>

      <div className="mt-10 divide-y divide-line border-y border-line">
        {hasEmail && (
          <ContactRow label="Email" href={`mailto:${profile.email}`} value={profile.email} />
        )}
        <ContactRow label="LinkedIn" href={profile.linkedin} value="ayman-ibnou-el-mehdi" external />
        <ContactRow label="GitHub" href={profile.github} value="aymanibnouelmehdi-coder" external />
        <ContactRow
          label="A note"
          href={profile.linkedinPost}
          value="Latest LinkedIn post"
          external
        />
      </div>

      {!hasEmail && (
        <p className="mt-6 text-sm text-faint">Placeholder — add an email address in src/data/profile.ts.</p>
      )}

      {profile.location && (
        <p className="mt-8 inline-flex items-center gap-2 text-sm text-muted">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          {profile.location}
        </p>
      )}
    </Section>
  );
}

function ContactRow({
  label,
  href,
  value,
  external = false,
}: {
  label: string;
  href: string;
  value: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center justify-between gap-4 py-5"
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">{label}</span>
      <span className="inline-flex items-center gap-2 text-right text-base text-fg underline decoration-transparent underline-offset-4 transition-colors group-hover:text-accent group-hover:decoration-accent sm:text-lg">
        {value}
        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </span>
    </a>
  );
}
