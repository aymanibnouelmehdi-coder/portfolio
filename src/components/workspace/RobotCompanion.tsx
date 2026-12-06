import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { robotAsset } from "./characters";
import { useWorkspace } from "./workspaceStore";
import { INTRO_NOD, MOOD_FOLLOW, MOOD_LOOK_BIAS, MOOD_TILT, NOD, moodOf } from "./robotMood";

const spring = { type: "spring", stiffness: 70, damping: 16 } as const;

/**
 * Layered 2D puppet: a head layer pivoting on the neck over a body layer.
 * It only rolls, shifts and nods. Real head turning and arm gestures need the
 * Phase 2 rigged model.
 */
export function RobotCompanion({
  pointerX,
  animate: live,
}: {
  pointerX: MotionValue<number>;
  animate: boolean;
}) {
  const section = useWorkspace((s) => s.section);
  const sectionTick = useWorkspace((s) => s.sectionTick);
  const ackTick = useWorkspace((s) => s.ackTick);
  const curious = useWorkspace((s) => s.curious);
  const resting = useWorkspace((s) => s.resting);

  const mood = moodOf({ resting, curious, section });

  const follow = useMotionValue(1);
  const lookBias = useMotionValue(0);
  const tilt = useMotionValue(0);
  const nod = useMotionValue(0);

  useEffect(() => {
    if (!live) return;
    const controls = [
      animate(follow, MOOD_FOLLOW[mood], spring),
      animate(lookBias, MOOD_LOOK_BIAS[mood], spring),
      animate(tilt, MOOD_TILT[mood], spring),
    ];
    return () => controls.forEach((c) => c.stop());
  }, [live, mood, follow, lookBias, tilt]);

  // One short nod: on arrival, on each section change, on each in-page click.
  useEffect(() => {
    if (!live) return;
    const c = animate(nod, NOD.keys, { duration: NOD.duration, ease: "easeInOut" });
    return () => c.stop();
  }, [live, sectionTick, ackTick, nod]);

  useEffect(() => {
    if (!live) return;
    const t = window.setTimeout(() => {
      animate(nod, INTRO_NOD.keys, { duration: INTRO_NOD.duration, ease: "easeInOut" });
    }, INTRO_NOD.delayMs);
    return () => window.clearTimeout(t);
  }, [live, nod]);

  const headRotate = useTransform(
    [pointerX, follow, lookBias, tilt] as MotionValue<number>[],
    ([x, f, b, t]: number[]) => x * 5 * f + b + t,
  );
  const headX = useTransform(
    [pointerX, follow, lookBias] as MotionValue<number>[],
    ([x, f, b]: number[]) => x * 2 * f + b * 0.3,
  );
  const bodyX = useTransform(pointerX, (x) => x * 1.5);

  const { width, height, head, pivot, bodyTop } = robotAsset;
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;

  return (
    <div
      className="relative h-full w-full"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <motion.div
        className={`absolute inset-x-0 bottom-0 ${live ? "robot-breathe" : ""}`}
        style={{ top: pct(bodyTop, height), x: live ? bodyX : 0 }}
      >
        <img
          src={robotAsset.bodySrc}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full"
        />
      </motion.div>

      <motion.div
        className="absolute"
        style={{
          left: pct(head.x, width),
          top: pct(head.y, height),
          width: pct(head.width, width),
          height: pct(head.height, height),
          transformOrigin: `${(pivot.x / head.width) * 100}% ${(pivot.y / head.height) * 100}%`,
          rotate: live ? headRotate : 0,
          x: live ? headX : 0,
          y: live ? nod : 0,
        }}
      >
        <img
          src={robotAsset.headSrc}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full"
        />
      </motion.div>
    </div>
  );
}
