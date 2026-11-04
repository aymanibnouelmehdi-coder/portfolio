import { GitBranch, Link, Mail } from "lucide-react";
import { profile } from "../../data/profile";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto max-w-6xl px-6 md:px-8 lg:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-sm text-slate-500">
          © {year} {profile.firstName} {profile.name.split(" ").slice(1).join(" ")}. All rights reserved.
        </div>
        <div className="flex items-center gap-4">
          <a href={profile.github} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-cyan-400 transition">
            <GitBranch className="h-4 w-4" />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-cyan-400 transition">
            <Link className="h-4 w-4" />
          </a>
          <a href={`mailto:${profile.email}`} className="text-slate-500 hover:text-cyan-400 transition">
            <Mail className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
