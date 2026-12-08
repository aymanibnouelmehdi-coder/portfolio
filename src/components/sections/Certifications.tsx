import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import {
  certifications,
  coursesInProgress,
  certificatePdfExists,
} from "../../data/certifications";
import { ArrowUpRight } from "lucide-react";
import { Panel } from "../ui/Panel";
import { MetaLabel } from "../ui/MetaLabel";
import { StatusDot } from "../ui/StatusDot";

export function Certifications() {
  const completed = certifications.filter((cert) => cert.status === "completed");
  const inProgressCerts = certifications.filter((cert) => cert.status === "in-progress");

  return (
    <Section id="certifications">
      <SectionHeader index="04" label="Credentials" title="Courses open on the desk.">
        Cisco Networking Academy and university coursework. Completed credentials will be listed
        here with a way to verify them, once they exist.
      </SectionHeader>

      <div className="mt-12">
        <MetaLabel tone="accent">Verified credentials</MetaLabel>
        {completed.length > 0 ? (
          <ul className="mt-4 grid gap-5 md:grid-cols-2">
            {completed.map((cert) => (
              <Panel as="li" key={cert.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-lg font-medium text-fg">{cert.name}</h4>
                  <span className="inline-flex items-center gap-2">
                    <StatusDot />
                    <MetaLabel as="span" tone="accent">Completed</MetaLabel>
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {cert.issuer}
                  {cert.issuedDate ? ` · ${cert.issuedDate}` : ""}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{cert.description}</p>
                {cert.skills.length > 0 && <p className="mt-3 text-sm text-fg">{cert.skills.join(" · ")}</p>}
                <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-4 text-sm">
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-fg underline decoration-line-strong underline-offset-4 hover:text-accent"
                    >
                      Verify <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {cert.certificatePdf && certificatePdfExists(cert.certificatePdf) && (
                    <a
                      href={cert.certificatePdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-fg underline decoration-line-strong underline-offset-4 hover:text-accent"
                    >
                      View PDF <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {cert.credentialId && <span className="font-mono text-xs text-faint">ID {cert.credentialId}</span>}
                </div>
              </Panel>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-md border border-dashed border-line-strong px-5 py-6 text-sm text-muted">
            None yet. Each completed credential will appear here with its verification link and ID.
          </p>
        )}
      </div>

      <div className="mt-12">
        <MetaLabel tone="amber">In progress</MetaLabel>
        <ul className="mt-4 grid gap-5 md:grid-cols-2">
          {[...inProgressCerts, ...coursesInProgress].map((item) => (
            <Panel as="li" key={item.id}>
              <div className="flex items-center gap-2">
                <StatusDot tone="amber" />
                <MetaLabel as="span">{item.issuer}</MetaLabel>
              </div>
              <h4 className="mt-3 text-lg font-medium text-fg">{item.name}</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              {item.skills.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Topics">
                  {item.skills.map((skill) => (
                    <li key={skill} className="rounded border border-line-strong px-2 py-0.5 font-mono text-xs text-fg">
                      {skill}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ))}
        </ul>
      </div>
    </Section>
  );
}
