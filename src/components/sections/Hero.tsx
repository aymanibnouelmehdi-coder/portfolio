import { motion } from "framer-motion";
import { ArrowRight, GitBranch, Link, Download } from "lucide-react";
import { profile } from "../../data/profile";

// const roles = ["IT Student", "Aspiring Cybersecurity Professional", "Learner & Builder"];

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-grid mask-radial-fade opacity-[0.5] pointer-events-none" />

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[200px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-8 lg:px-10 py-20 w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-medium tracking-wide uppercase text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Available for opportunities
            </span>
            <span className="text-xs text-slate-500">{profile.location}</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[0.9]">
            <span className="block text-slate-200">{profile.firstName}</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-400 text-glow">
              {profile.name.split(" ").slice(1).join(" ")}
            </span>
          </h1>

          <div className="mt-6 h-10 flex items-center">
            <p className="text-xl md:text-2xl text-slate-300 font-medium">{profile.headline}</p>
          </div>

          <p className="mt-6 text-lg leading-relaxed text-slate-400 max-w-2xl">
            {profile.bio}
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-ink-950 font-medium px-5 py-3 transition"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition" />
            </a>
            <a
              href={profile.cvUrl ?? "#"}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-slate-200 hover:border-cyan-400/50 hover:text-white transition"
            >
              <Download className="h-4 w-4" />
              Download CV
            </a>
          </div>

          <div className="mt-10 flex items-center gap-5 text-slate-500">
            <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition">
              <GitBranch className="h-5 w-5" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition">
              <Link className="h-5 w-5" />
            </a>
          </div>
        </motion.div>

        {/* Terminal window mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-16 md:mt-20 max-w-2xl"
        >
          <div className="card rounded-xl p-4">
            <div className="flex items-center gap-1.5 mb-3">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
              <span className="h-3 w-3 rounded-full bg-green-500/80" />
              <span className="ml-3 text-[11px] font-mono text-slate-500">terminal — portfolio@local</span>
            </div>
            <pre className="font-mono text-[13px] leading-relaxed text-slate-300">
              <span className="text-slate-500">$</span> whoami
              <br />
              <span className="text-cyan-300">IT Student</span> <span className="text-slate-500">| Aspiring Cybersecurity Professional</span>
              <br />
              <br />
              <span className="text-slate-500">$</span> cat tech-stack.txt
              <br />
              <span className="text-emerald-300">• C, C++, Python</span>
              <br />
              <span className="text-emerald-300">• SQL, Oracle</span>
              <br />
              <span className="text-emerald-300">• Git, VS Code</span>
              <br />
              <span className="text-slate-500">...</span>
              <br />
              <br />
              <span className="text-slate-500">$</span> <span className="caret" />
            </pre>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
