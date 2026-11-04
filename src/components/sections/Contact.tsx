import { motion } from "framer-motion";
import { Section } from "../ui/Section";
import { profile } from "../../data/profile";
import { Mail, GitBranch, Link, MapPin, Send } from "lucide-react";
import { useState } from "react";

export function Contact() {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder — in production, wire to a form service (Formspree, Getform, etc.)
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setFormState({ name: "", email: "", message: "" });
  };

  return (
    <Section id="contact">
      <div className="grid lg:grid-cols-5 gap-12 items-start">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="lg:col-span-2"
        >
          <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-400 mb-3">Contact</h2>
          <h3 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">Let's connect.</h3>
          <p className="text-slate-400 leading-relaxed mb-8">
            I'm always open to discussing new opportunities, collaborations, or technical discussions. Feel free to reach out.
          </p>

          <div className="space-y-4">
            <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-slate-300 hover:text-cyan-400 transition">
              <Mail className="h-4 w-4" />
              <span className="text-sm">{profile.email}</span>
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-slate-300 hover:text-cyan-400 transition">
              <GitBranch className="h-4 w-4" />
              <span className="text-sm">GitHub</span>
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-slate-300 hover:text-cyan-400 transition">
              <Link className="h-4 w-4" />
              <span className="text-sm">LinkedIn</span>
            </a>
            <div className="flex items-center gap-3 text-slate-500">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">{profile.location}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3"
        >
          <div className="card rounded-2xl p-7">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Name</label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={e => setFormState({ ...formState, name: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Email</label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={e => setFormState({ ...formState, email: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition"
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">Message</label>
                <textarea
                  required
                  rows={5}
                  value={formState.message}
                  onChange={e => setFormState({ ...formState, message: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition resize-y"
                  placeholder="Tell me about your project or opportunity..."
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-ink-950 font-medium px-5 py-3 transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
              {sent && (
                <p className="text-sm text-emerald-400">Thanks! Message sent. (Demo only — connect to a form service in production.)</p>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
