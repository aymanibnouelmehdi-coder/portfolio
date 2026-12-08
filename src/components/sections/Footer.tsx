import { profile } from "../../data/profile";

const year = new Date().getFullYear();

export function Footer() {
  const hasEmail = Boolean(profile.email.trim());

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.12em]">
          © {year} {profile.name} · Digital research lab
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <a className="hover:text-accent" href={profile.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a className="hover:text-accent" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          {hasEmail && (
            <a className="hover:text-accent" href={`mailto:${profile.email}`}>
              Email
            </a>
          )}
          <a className="hover:text-accent" href="#hero">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
