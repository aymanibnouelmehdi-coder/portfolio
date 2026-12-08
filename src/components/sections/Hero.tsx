import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cvConfig, profile } from "../../data/profile";
import { WorkspaceStage } from "../workspace3d/WorkspaceStage";
import { MetaLabel } from "../ui/MetaLabel";
import { NetworkLines } from "../ui/NetworkLines";
import { StatusDot } from "../ui/StatusDot";

const btn =
  "inline-flex items-center gap-2 rounded-md px-5 py-3 text-sm font-medium transition-colors";

export function Hero() {
  const reduce = useReducedMotion();
  const hasCv = cvConfig.isAvailable && Boolean(profile.cvUrl);
  const surname = profile.name.replace(profile.firstName, "").trim();

  return (
    <section id="hero" className="relative overflow-hidden" aria-labelledby="hero-title">
      <NetworkLines className="pointer-events-none absolute -right-10 top-0 h-60 w-[44rem] max-w-none text-accent/25 [mask-image:linear-gradient(to_left,#000,transparent)]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:gap-6 lg:py-8">
        <motion.div
          className="lg:col-span-7"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <StatusDot pulse />
              <MetaLabel tone="accent">System online</MetaLabel>
            </span>
            <MetaLabel>Digital research lab · {profile.location}</MetaLabel>
          </div>

          <h1
            id="hero-title"
            className="mt-6 text-[3.2rem] font-semibold leading-[0.95] tracking-tight text-fg sm:text-7xl lg:text-[5.2rem]"
          >
            {profile.firstName}
            <span className="mt-2 block text-[0.56em] font-medium text-muted">{surname}</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-snug text-fg sm:text-xl">{profile.headline}</p>
          <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-[17px]">
            {profile.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" className={`${btn} bg-accent text-on-accent hover:bg-fg`}>
              See the work
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btn} border border-line-strong text-fg hover:border-accent hover:text-accent`}
            >
              GitHub
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btn} border border-line-strong text-fg hover:border-accent hover:text-accent`}
            >
              LinkedIn
            </a>
            {hasCv ? (
              <a
                href={profile.cvUrl}
                download={cvConfig.fileName}
                className="inline-flex items-center px-3 py-3 text-sm text-muted underline decoration-line-strong underline-offset-4 hover:text-fg"
              >
                Download CV
              </a>
            ) : (
              <p className="px-1 text-sm text-faint">{cvConfig.unavailableMessage}</p>
            )}
          </div>

          <dl className="mt-10 grid max-w-xl grid-cols-1 gap-x-8 gap-y-4 border-t border-line pt-5 sm:grid-cols-3">
            <div>
              <MetaLabel as="dt">User profile</MetaLabel>
              <dd className="mt-1.5 text-sm text-fg">{profile.role}</dd>
            </div>
            <div>
              <MetaLabel as="dt">Studying</MetaLabel>
              <dd className="mt-1.5 text-sm text-fg">Programming, databases, networks</dd>
            </div>
            <div>
              <MetaLabel as="dt">Direction</MetaLabel>
              <dd className="mt-1.5 inline-flex items-center gap-2 text-sm text-fg">
                <StatusDot tone="amber" />
                Cybersecurity, in preparation
              </dd>
            </div>
          </dl>
        </motion.div>

        <motion.div
          className="lg:col-span-5"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.1 }}
        >
          <div className="mx-auto mb-3 flex max-w-[380px] items-center justify-between sm:max-w-[460px] lg:max-w-[520px]">
            <MetaLabel>Workspace · interactive</MetaLabel>
            <MetaLabel tone="accent" className="inline-flex items-center gap-2">
              <StatusDot /> Network status
            </MetaLabel>
          </div>
          <WorkspaceStage />
        </motion.div>
      </div>
    </section>
  );
}
