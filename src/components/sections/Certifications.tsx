import { motion } from "framer-motion";
import { Section } from "../ui/Section";
import { certifications, coursesInProgress } from "../../data/certifications";
import { Award, Clock, ExternalLink } from "lucide-react";

export function Certifications() {
  const completed = certifications.filter((c) => c.status === "completed");
  const inProgress = certifications.filter((c) => c.status === "in-progress");

  return (
    <Section id="certifications">
      <div className="mb-12 md:mb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-400 mb-3">Certifications & Courses</h2>
          <h3 className="text-3xl md:text-4xl font-bold tracking-tight">Structured learning in progress.</h3>
          <p className="mt-3 text-slate-400 max-w-2xl">Cisco Networking Academy courses and university coursework drive my progress. Credentials are listed as they are earned.</p>
        </motion.div>
      </div>

      {/* In Progress */}
      <div className="mb-14">
        <h4 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-400" />
          Currently In Progress
        </h4>
        <div className="grid md:grid-cols-2 gap-5">
          {inProgress.map((cert, i) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="card rounded-2xl p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h5 className="font-semibold leading-snug">{cert.name}</h5>
                  <p className="text-sm text-slate-500 mt-1">{cert.issuer}</p>
                </div>
                <span className="shrink-0 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 px-2.5 py-1 text-[10px] uppercase tracking-wide">
                  In Progress
                </span>
              </div>
              <p className="text-sm text-slate-400 mb-3">{cert.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {cert.skills.map((skill) => (
                  <span key={skill} className="rounded-md bg-white/[0.04] border border-white/10 px-2 py-0.5 text-[11px] text-slate-400">
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Completed */}
      <div className="mb-14">
        <h4 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <Award className="h-4 w-4 text-cyan-400" />
          Completed
        </h4>
        {completed.length === 0 ? (
          <div className="card rounded-2xl p-8 text-center">
            <p className="text-slate-500">No completed certifications yet. First credentials will appear here upon completion.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {completed.map((cert, i) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="card rounded-2xl p-6"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h5 className="font-semibold leading-snug">{cert.name}</h5>
                    <p className="text-sm text-slate-500 mt-1">{cert.issuer} • {cert.issuedDate}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mb-3">{cert.description}</p>
                {cert.credentialUrl && (
                  <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300">
                    Verify credential <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Courses in progress */}
      <div>
        <h4 className="text-lg font-semibold mb-6">University Courses</h4>
        <div className="grid md:grid-cols-2 gap-5">
          {coursesInProgress.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="card rounded-2xl p-6"
            >
              <h5 className="font-semibold leading-snug">{course.name}</h5>
              <p className="text-sm text-slate-500 mt-1">{course.issuer}</p>
              <p className="text-sm text-slate-400 mt-3">{course.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {course.skills.map((skill) => (
                  <span key={skill} className="rounded-md bg-white/[0.04] border border-white/10 px-2 py-0.5 text-[11px] text-slate-400">
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
