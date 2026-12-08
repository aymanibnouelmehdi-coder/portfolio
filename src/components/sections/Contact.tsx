import { profile } from "../../data/profile";
import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import { Panel } from "../ui/Panel";
import { MetaLabel } from "../ui/MetaLabel";
import { StatusDot } from "../ui/StatusDot";
import { ArrowUpRight, MapPin } from "lucide-react";

export function Contact() {
  const hasEmail = Boolean(profile.email.trim());

  return (
    <Section id="contact">
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
      <SectionHeader index="05" label="Establish connection" title="The useful next step is a message.">
        {hasEmail
          ? "Email is the direct line. GitHub and LinkedIn are there if you would rather look at the work first."
          : "An email address is not published yet. Until it is, LinkedIn and GitHub are the working ways to reach me."}
      </SectionHeader>
      {profile.location && (
        <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          {profile.location}
        </p>
      )}
      </div>

      <Panel className="!p-0 lg:col-span-7">
        <ul className="divide-y divide-line">
          {hasEmail ? (
            <ContactRow label="Email" href={`mailto:${profile.email}`} value={profile.email} />
          ) : (
            <li className="flex items-center justify-between gap-4 px-5 py-5 sm:px-6">
              <span className="inline-flex items-center gap-3">
                <StatusDot tone="amber" />
                <MetaLabel as="span">Email</MetaLabel>
              </span>
              <span className="text-base text-muted">Not published yet</span>
            </li>
          )}
          <ContactRow label="LinkedIn" href={profile.linkedin} value="ayman-ibnou-el-mehdi" external />
          <ContactRow label="GitHub" href={profile.github} value="aymanibnouelmehdi-coder" external />
          <ContactRow label="A note" href={profile.linkedinPost} value="Latest LinkedIn post" external />
        </ul>
      </Panel>

      </div>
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
    <li>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="group flex items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-fg/[0.03] sm:px-6"
      >
        <span className="inline-flex items-center gap-3">
          <StatusDot />
          <MetaLabel as="span">{label}</MetaLabel>
        </span>
        <span className="inline-flex min-w-0 items-center gap-2 text-right text-base text-fg transition-colors group-hover:text-accent sm:text-lg">
          <span className="truncate">{value}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </span>
      </a>
    </li>
  );
}
