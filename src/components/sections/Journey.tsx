import { motion } from "framer-motion";
import { Section } from "../ui/Section";
import { timelineByCategory } from "../../data/timeline";
import * as Icons from "lucide-react";

const categoryConfig: Record<string, { title: string; color: string; bg: string }> = {
  "completed": { title: "Completed", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" },
  "currently-learning": { title: "Currently Learning", color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/30" },
  "next-goals": { title: "Next Goals", color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/30" },
  "future-specialization": { title: "Future Specialization: Cybersecurity", color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/30" },
};

export function Journey() {
  return (
    <Section id="journey">
      <div className="mb-12 md:mb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-400 mb-3">Learning Journey</h2>
          <h3 className="text-3xl md:text-4xl font-bold tracking-tight">Roadmap from foundations to cybersecurity.</h3>
          <p className="mt-3 text-slate-400 max-w-2xl">A living document of my technical development — what I've completed, what I'm learning now, and where I'm headed.</p>
        </motion.div>
      </div>

      <div className="space-y-12">
        {Object.entries(timelineByCategory).map(([key, items]) => {
          const config = categoryConfig[key];
          const Icon = items[0]?.icon ? (Icons as Record<string, any>)[items[0].icon] : Icons.Target;

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
            >
              <div className="flex items-center gap-3 mb-6">
                <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${config.bg}`}>
                  <Icon className={`h-3.5 w-3.5 ${config.color}`} />
                  {config.title}
                </span>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => {
                  const ItemIcon = (Icons as Record<string, any>)[item.icon || 'Circle'] || Icons.Circle;
                  return (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -2 }}
                      className="card rounded-2xl p-5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-9 w-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                          <ItemIcon className="h-4 w-4 text-slate-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="font-semibold leading-snug text-sm">{item.title}</h5>
                          {item.date && <p className="text-[11px] text-slate-600 mt-0.5">{item.date}</p>}
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed">{item.description}</p>
                          {item.tags && (
                            <div className="mt-2.5 flex flex-wrap gap-1">
                              {item.tags.map(tag => (
                                <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-white/[0.03] border border-white/10 text-slate-500">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}
