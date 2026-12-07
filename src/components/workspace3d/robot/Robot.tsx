import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import type { MotionValue } from "framer-motion";
import { INTRO_NOD, NOD, moodOf, sampleKeyframes } from "../../workspace/robotMood";
import { workspaceStore } from "../../workspace/workspaceStore";
import { getTestHook } from "../testHook";
import { buildRobot } from "./buildRobot";
import type { BuiltRobot } from "./buildRobot";
import { GREET, RobotMotion } from "./motion";

/** Frame interval while only breathing: the pose barely changes, so no need for 60 fps. */
const BREATH_FRAME_MS = 40;
const REST_FRAME_MS = 100;
/** The cast shadow is static; it is refreshed every few animated frames. */
const SHADOW_EVERY = 8;

export interface RobotPointer {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

/** The welcome wave plays once per page load, whatever remounts the scene. */
let greeted = false;

interface Nod {
  start: number;
  keys: number[];
  duration: number;
}

/**
 * Drives the rig. Runs inside the Canvas: reads the shared workspace store and
 * the smoothed pointer, solves the pose in `useFrame`, and asks for frames only
 * while something moves (plus a slow trickle for breathing), so a still scene
 * costs nothing and a hidden one nothing at all.
 */
function RobotAnimator({
  built,
  pointer,
  visible,
  ready,
}: {
  built: BuiltRobot;
  pointer: RobotPointer | null;
  visible: boolean;
  ready: boolean;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const motion = useMemo(() => new RobotMotion(built.rig, built.glow), [built]);
  const nod = useRef<Nod | null>(null);
  const pulse = useRef(0);
  const greet = useRef<{ start: number } | null>(null);
  const freeze = useRef<number | null>(null);
  const wasMoving = useRef(false);
  const seen = useRef(false);
  const timer = useRef(0);
  const tmp = useMemo(() => new Vector3(), []);
  const last = useRef({ section: workspaceStore.getState().sectionTick, ack: workspaceStore.getState().ackTick });

  // Phase 1 events: a short nod on arrival, on each section change and each in-page click.
  useEffect(() => {
    const startNod = (keys: number[], duration: number) => {
      nod.current = { start: performance.now(), keys, duration };
      invalidate();
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The greeting waits for the stage to be revealed (fade-in), so visitors see all of it.
    const intro = window.setTimeout(() => {
      if (greeted || reduced) {
        if (!greeted) startNod(INTRO_NOD.keys, INTRO_NOD.duration);
        return;
      }
      if (document.hidden || workspaceStore.getState().resting) return;
      greeted = true;
      greet.current = { start: performance.now() };
      invalidate();
    }, ready ? INTRO_NOD.delayMs - 600 : 60_000);
    const unsubscribe = workspaceStore.subscribe(() => {
      const s = workspaceStore.getState();
      if (s.sectionTick !== last.current.section) startNod(NOD.keys, NOD.duration);
      if (s.ackTick !== last.current.ack) {
        startNod(NOD.keys, NOD.duration);
        pulse.current = 1;
      }
      last.current = { section: s.sectionTick, ack: s.ackTick };
      invalidate(); // mood changes (curiosity, rest) need a frame
    });
    return () => {
      window.clearTimeout(intro);
      unsubscribe();
    };
  }, [invalidate, ready]);

  // Pointer: the springs live in framer-motion; each change asks for a frame.
  useEffect(() => {
    if (!pointer) return;
    const wake = () => {
      seen.current = true;
      invalidate();
    };
    const offs = [pointer.x.on("change", wake), pointer.y.on("change", wake)];
    return () => offs.forEach((off) => off());
  }, [pointer, invalidate]);

  // Hidden or scrolled away: no pending timers, the loop itself is off.
  useEffect(() => {
    if (!visible) window.clearTimeout(timer.current);
    return () => window.clearTimeout(timer.current);
  }, [visible]);

  useEffect(() => {
    const hook = getTestHook();
    if (hook) {
      hook.robot = () => motion.snapshot();
      // Test-only: start the wave now, or freeze it at a given time (seconds); null releases.
      hook.greet = (t?: number | null) => {
        if (typeof t === "number") freeze.current = t;
        else if (t === null) freeze.current = null;
        else greet.current = { start: performance.now() };
        invalidate();
      };
    }
    return () => {
      if (hook) {
        hook.robot = undefined;
        hook.greet = undefined;
      }
    };
  }, [motion, invalidate]);

  useFrame((state, delta) => {
    window.clearTimeout(timer.current);
    const now = performance.now();
    const dt = Math.min(delta, 0.05);
    const store = workspaceStore.getState();
    const mood = moodOf(store);

    // Where the pointer is relative to the head, on screen.
    let gazeX = 0;
    let gazeY = 0;
    if (pointer && seen.current) {
      built.rig.head.group.getWorldPosition(tmp);
      tmp.project(state.camera);
      const rect = state.gl.domElement.getBoundingClientRect();
      const hx = rect.left + ((tmp.x + 1) / 2) * rect.width;
      const hy = rect.top + ((1 - tmp.y) / 2) * rect.height;
      const px = ((pointer.x.get() + 1) / 2) * window.innerWidth;
      const py = ((pointer.y.get() + 1) / 2) * window.innerHeight;
      gazeX = Math.max(-1, Math.min(1, (px - hx) / (window.innerWidth * 0.5)));
      gazeY = Math.max(-1, Math.min(1, (py - hy) / (window.innerHeight * 0.5)));
    }

    let nodValue = 0;
    const n = nod.current;
    if (n) {
      const t = (now - n.start) / (n.duration * 1000);
      if (t >= 1) nod.current = null;
      else nodValue = sampleKeyframes(n.keys, t) || 1e-4;
    }
    pulse.current *= Math.exp(-dt / 0.45);
    if (pulse.current < 0.01) pulse.current = 0;

    let greetT = -1;
    if (freeze.current !== null) greetT = freeze.current;
    else if (greet.current) {
      greetT = (now - greet.current.start) / 1000;
      if (greetT > GREET.total) {
        greet.current = null;
        greetT = -1;
      }
    }

    const moving = motion.step(dt, state.clock.elapsedTime, {
      mood,
      gazeX,
      gazeY,
      hasPointer: Boolean(pointer) && seen.current,
      nod: nodValue,
      pulse: pulse.current,
      greet: greetT,
    });
    // Shadow: refreshed every few frames while the pose changes, and once when it comes
    // to rest. Breathing alone is too small to be worth a second pass.
    if ((moving && motion.frames % SHADOW_EVERY === 0) || (!moving && wasMoving.current)) {
      state.gl.shadowMap.needsUpdate = true;
    }
    wasMoving.current = moving;

    if (moving) state.invalidate();
    else {
      timer.current = window.setTimeout(
        () => state.invalidate(),
        mood === "rest" ? REST_FRAME_MS : BREATH_FRAME_MS,
      );
    }
  });

  return null;
}

/**
 * The robot. `pointer` is null when nothing should be followed (touch devices
 * forced into 3D); the breathing and the Phase 1 reactions still run.
 */
export function Robot({
  position,
  scale,
  yaw,
  pointer = null,
  visible = true,
  ready = true,
  animated = false,
}: {
  position: [number, number, number];
  scale: number;
  yaw: number;
  pointer?: RobotPointer | null;
  visible?: boolean;
  ready?: boolean;
  animated?: boolean;
}) {
  const built = useMemo(() => buildRobot(), []);
  useEffect(() => () => built.dispose(), [built]);

  return (
    <group position={position} rotation={[0, yaw, 0]} scale={scale}>
      <primitive object={built.root} />
      {animated && <RobotAnimator built={built} pointer={pointer} visible={visible} ready={ready} />}
    </group>
  );
}
