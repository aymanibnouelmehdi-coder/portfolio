import { motion } from "framer-motion";
import { profile } from "../../data/profile";
import { Section } from "../ui/Section";

export function About() {
  return (
    <Section id="about">
      <div className="grid md:grid-cols-5 gap-12 items-start">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="md:col-span-2"
        >
          <div className="mb-6">
            <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-400 mb-3">About Me</h2>
            <h3 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              Building technical foundations for a cybersecurity career.
            </h3>
          </div>
          <div className="space-y-4 text-slate-400 leading-relaxed">
            {profile.about.journey.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.1 }}
          className="md:col-span-3"
        >
          <div className="card rounded-2xl p-7 space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-2">Why Cybersecurity</h4>
              <p className="text-slate-400 leading-relaxed">{profile.about.whyCybersecurity}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-3">Long-term objectives</h4>
              <ul className="space-y-2.5">
                {profile.about.longTerm.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span className="text-slate-400 text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-white/10 pt-6">
              <h4 className="text-sm font-semibold text-slate-200 mb-3">Academic background</h4>
              <div className="space-y-1 text-sm">
                <p className="text-slate-200 font-medium">{profile.about.education.institution}</p>
                <p className="text-slate-400">{profile.about.education.degree} · {profile.about.education.period}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {profile.about.education.subjects.map((subj) => (
                    <span key={subj} className="rounded-md bg-white/[0.04] border border-white/10 px-2.5 py-1 text-[11px] text-slate-400">
                      {subj}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
