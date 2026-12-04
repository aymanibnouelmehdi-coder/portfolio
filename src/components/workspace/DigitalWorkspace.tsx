import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { RetroComputer } from "./RetroComputer";
import { RobotCompanion } from "./RobotCompanion";
import { useFinePointer, usePointerParallax } from "./usePointer";
import { workspaceStore } from "./workspaceStore";
import "./workspace.css";

const REST_AFTER_MS = 25_000;

/** Hero composition: terminal on the left, robot beside it, shared depth and state. */
export default function DigitalWorkspace() {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const live = reduce === false;
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const lastActive = useRef(0);

  const { x, y } = usePointerParallax(live && fine);

  // Depth: the nearer the layer, the further it moves.
  const glowX = useTransform(x, (v) => v * -10);
  const glowY = useTransform(y, (v) => v * -6);
  const pcX = useTransform(x, (v) => v * -4);
  const pcY = useTransform(y, (v) => v * -2);
  const robotX = useTransform(x, (v) => v * 8);
  const robotY = useTransform(y, (v) => v * 3);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Rest after inactivity or when the tab is hidden.
  useEffect(() => {
    if (!live) return;
    lastActive.current = Date.now();
    const wake = () => {
      lastActive.current = Date.now();
      workspaceStore.setResting(document.hidden);
    };
    const check = window.setInterval(() => {
      if (Date.now() - lastActive.current > REST_AFTER_MS) workspaceStore.setResting(true);
    }, 5000);
    const onVisibility = () => (document.hidden ? workspaceStore.setResting(true) : wake());
    const events = ["pointermove", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(check);
      events.forEach((e) => window.removeEventListener(e, wake));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [live]);

  // Curiosity on links, buttons and the terminal; acknowledgement on in-page links.
  useEffect(() => {
    if (!live || !fine) return;
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      workspaceStore.setCurious(Boolean(t?.closest("#hero a, #hero button, [data-workspace-hover]")));
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('a[href^="#"]')) workspaceStore.acknowledge();
    };
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    return () => {
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("click", onClick);
      workspaceStore.setCurious(false);
    };
  }, [live, fine]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-workspace-paused={!inView}
      className="relative mx-auto aspect-square w-full max-w-[520px] select-none"
    >
      <motion.div
        className="absolute inset-x-[8%] bottom-[6%] top-[14%] rounded-full opacity-60 blur-3xl"
        style={{
          background: "color-mix(in srgb, var(--accent-2) 20%, transparent)",
          x: live && fine ? glowX : 0,
          y: live && fine ? glowY : 0,
        }}
      />

      <motion.div
        className="absolute bottom-[3%] left-0 w-[66%]"
        style={{ x: live && fine ? pcX : 0, y: live && fine ? pcY : 0 }}
      >
        <div
          className="absolute inset-x-[6%] -bottom-[3%] h-[6%] rounded-[50%] opacity-60 blur-md"
          style={{ background: "rgba(0,0,0,0.45)" }}
        />
        <RetroComputer animate={live} />
      </motion.div>

      <motion.div
        className="absolute bottom-[2%] right-0 h-[96%]"
        style={{
          aspectRatio: "279 / 871",
          x: live && fine ? robotX : 0,
          y: live && fine ? robotY : 0,
        }}
      >
        <div
          className="absolute inset-x-[-10%] -bottom-[1.5%] h-[3%] rounded-[50%] opacity-60 blur-md"
          style={{ background: "rgba(0,0,0,0.45)" }}
        />
        <RobotCompanion pointerX={x} animate={live} />
      </motion.div>
    </div>
  );
}
