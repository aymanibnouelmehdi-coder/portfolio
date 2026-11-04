import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import * as Icons from "lucide-react";

interface SkillCardProps {
  name: string;
  description: string;
  proficiency: string;
  icon: string;
}

const proficiencyStyles: Record<string, { label: string; accent: string }> = {
  "Currently Learning": { label: "Currently Learning", accent: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" },
  "Familiar With": { label: "Familiar With", accent: "text-sky-400 border-sky-500/30 bg-sky-500/10" },
  Intermediate: { label: "Intermediate", accent: "text-blue-400 border-blue-500/30 bg-blue-500/10" },
  Proficient: { label: "Proficient", accent: "text-indigo-400 border-indigo-500/30 bg-indigo-500/10" },
};

export function SkillCard({ name, description, proficiency, icon }: SkillCardProps) {
  const IconComponent = (Icons as Record<string, any>)[icon] as LucideIcon || Icons.Code;
  const style = proficiencyStyles[proficiency] || proficiencyStyles["Familiar With"];

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="card card-hover rounded-2xl p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.03] border border-white/10">
          <IconComponent className="h-5 w-5 text-cyan-400" />
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium tracking-wide uppercase ${style.accent}`}>
          {style.label}
        </span>
      </div>
      <h3 className="mt-4 text-[17px] font-semibold tracking-tight">{name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
    </motion.div>
  );
}
