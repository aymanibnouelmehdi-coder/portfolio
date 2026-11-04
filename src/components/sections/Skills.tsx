import { motion } from "framer-motion";
import { Section } from "../ui/Section";
import { SkillCard } from "../ui/SkillCard";
import { skillCategories } from "../../data/skills";
import { Shield } from "lucide-react";

export function Skills() {
  return (
    <Section id="skills">
      <div className="mb-12 md:mb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-400 mb-3">Technical Skills</h2>
          <h3 className="text-3xl md:text-4xl font-bold tracking-tight">Honest proficiency, ongoing growth.</h3>
          <p className="mt-3 text-slate-400 max-w-2xl">Skills are organized by domain with conservative proficiency labels. I prioritize honest self-assessment over inflated claims — I'm a student building my foundation.</p>
        </motion.div>
      </div>

      <div className="space-y-14">
        {skillCategories.map((category, categoryIndex) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: categoryIndex * 0.05 }}
          >
            <div className="mb-6">
              <h4 className="text-xl font-semibold tracking-tight text-slate-100">{category.title}</h4>
              <p className="text-sm text-slate-500">{category.description}</p>
            </div>

            {category.skills.length === 0 ? (
              <div className="card rounded-2xl p-8 text-center">
                <Shield className="h-8 w-8 mx-auto text-slate-600 mb-3" />
                <p className="text-slate-500">Future cybersecurity skills — currently building foundations in programming and networking.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {category.skills.map((skill) => (
                  <SkillCard key={skill.name} {...skill} />
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
