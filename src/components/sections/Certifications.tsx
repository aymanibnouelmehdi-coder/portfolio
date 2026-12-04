import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";
import {
  certifications,
  coursesInProgress,
  certificatePdfExists,
} from "../../data/certifications";
import { ArrowUpRight } from "lucide-react";

export function Certifications() {
  const completed = certifications.filter((cert) => cert.status === "completed");
  const inProgressCerts = certifications.filter((cert) => cert.status === "in-progress");

  return (
    <Section id="certifications">
      <SectionHeader index="04" label="Study" title="Courses open on the desk.">
        Cisco Networking Academy and university coursework. Completed credentials will be listed
        here with a way to verify them, once they exist.
      </SectionHeader>

      {completed.length > 0 && (
        <div className="mt-12">
          <h3 className="font-serif text-2xl text-fg">Completed</h3>
          <ul className="mt-4 border-t border-line">
            {completed.map((cert) => (
              <li key={cert.id} className="border-b border-line py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-lg font-medium text-fg">{cert.name}</h4>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent-2">
                    Completed
                  </p>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {cert.issuer}
                  {cert.issuedDate ? ` · ${cert.issuedDate}` : ""}
                </p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{cert.description}</p>
                {cert.skills.length > 0 && (
                  <p className="mt-3 text-sm text-fg">{cert.skills.join(" · ")}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-fg underline decoration-line underline-offset-4"
                    >
                      Verify <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {cert.certificatePdf && certificatePdfExists(cert.certificatePdf) && (
                    <a
                      href={cert.certificatePdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-fg underline decoration-line underline-offset-4"
                    >
                      View PDF <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {cert.credentialId && (
                    <span className="font-mono text-xs text-faint">ID {cert.credentialId}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-12">
        <h3 className="font-serif text-2xl text-fg">In progress</h3>
        <ul className="mt-4 border-t border-line">
          {[...inProgressCerts, ...coursesInProgress].map((item) => (
            <li key={item.id} className="grid gap-3 border-b border-line py-6 md:grid-cols-12">
              <div className="md:col-span-8">
                <h4 className="text-lg font-medium text-fg">{item.name}</h4>
                <p className="mt-1 text-sm text-muted">{item.issuer}</p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
              <p className="text-sm text-fg md:col-span-4 md:text-right">
                {item.skills.join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
