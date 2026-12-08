import { useEffect, useSyncExternalStore } from "react";
import { useMotionValue, useSpring } from "framer-motion";

function subscribeFine(cb: () => void) {
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True on devices with a real mouse; touch devices get the simplified scene. */
export function useFinePointer() {
  return useSyncExternalStore(
    subscribeFine,
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => false,
  );
}

/**
 * Smoothed pointer position in -1..1 relative to the viewport centre.
 * Motion values only: no React re-render on pointer movement.
 */
export function usePointerParallax(
  enabled: boolean,
  spring: { stiffness: number; damping: number; mass: number } = { stiffness: 90, damping: 20, mass: 0.6 },
) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, spring);
  const y = useSpring(rawY, spring);

  useEffect(() => {
    if (!enabled) {
      rawX.set(0);
      rawY.set(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, rawX, rawY]);

  return { x, y };
}
