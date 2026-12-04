import { Suspense, lazy, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cvConfig, profile } from "../../data/profile";
import { SceneFallback } from "../three/SceneFallback";

const HeroScene = lazy(() => import("../three/HeroScene"));

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Hero() {
  const reduce = useReducedMotion();
  const hasCv = cvConfig.isAvailable && Boolean(profile.cvUrl);
  const [webgl] = useState(detectWebGL);
  const motionReady = reduce !== null;
  const showScene = motionReady && webgl && reduce === false;
  const sceneNote = !motionReady
    ? "A study model of a system taken apart."
    : showScene
      ? "A study model. Move the pointer over it."
      : !webgl
        ? "A still drawing — WebGL is not available in this browser."
        : "A still drawing, shown because motion is reduced.";

  return (
    <section id="hero" className="relative overflow-hidden" aria-labelledby="hero-title">
      <div
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full opacity-70 blur-3xl"
        style={{ background: "color-mix(in srgb, var(--accent) 18%, transparent)" }}
        aria-hidden="true"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:gap-6 lg:py-8">
        <motion.div
          className="lg:col-span-7"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            IT student · {profile.location}
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-serif text-[3.4rem] font-medium leading-[0.92] tracking-tight text-fg sm:text-7xl lg:text-[5.4rem]"
          >
            {profile.firstName}
            <span className="mt-1 block font-serif text-[0.62em] italic text-muted">
              {profile.name.replace(profile.firstName, "").trim()}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-snug text-fg sm:text-xl">
            {profile.headline}
          </p>
          <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-[17px]">
            {profile.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-on-accent transition-transform hover:-translate-y-0.5"
            >
              See the work
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-medium text-fg transition-colors hover:bg-fg/5"
            >
              GitHub
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-medium text-fg transition-colors hover:bg-fg/5"
            >
              LinkedIn
            </a>
            {hasCv ? (
              <a
                href={profile.cvUrl}
                download={cvConfig.fileName}
                className="inline-flex items-center rounded-full px-3 py-3 text-sm text-muted underline decoration-line underline-offset-4 hover:text-fg"
              >
                Download CV
              </a>
            ) : (
              <p className="px-1 text-sm text-faint">{cvConfig.unavailableMessage}</p>
            )}
          </div>
        </motion.div>

        <motion.div
          className="lg:col-span-5"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.1 }}
        >
          <div className="relative h-[280px] sm:h-[380px] lg:h-[460px]">
            {showScene ? (
              <Suspense fallback={<SceneFallback />}>
                <HeroScene />
              </Suspense>
            ) : (
              <SceneFallback />
            )}
          </div>
          <p className="text-center font-mono text-[11px] tracking-wide text-faint">{sceneNote}</p>
        </motion.div>
      </div>
    </section>
  );
}
