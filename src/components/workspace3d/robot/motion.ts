import type { Mood } from "../../workspace/robotMood";
import type { RobotRig } from "./buildRobot";

/** Per-frame input of the pose solver, in plain numbers (no React, no three). */
export interface MotionInput {
  mood: Mood;
  /** Where the pointer is relative to the head on screen, -1..1 (x right, y down). */
  gazeX: number;
  gazeY: number;
  /** False until a fine pointer has moved: the robot then keeps a neutral gaze. */
  hasPointer: boolean;
  /** Nod amplitude in the 2D scene's units (0..5). */
  nod: number;
  /** 0..1, decaying flash of the neck ring after a click on an in-page link. */
  pulse: number;
  /** Seconds since the welcome wave started, or -1 when it is not playing. */
  greet: number;
}

/** Pose targets (radians) of one mood. `follow` is how much of the pointer gaze is used. */
interface Pose {
  follow: number;
  yaw: number;
  pitch: number;
  roll: number;
  lean: number;
  drop: number;
  elbow: number;
  breath: number;
  glow: number;
}

/** Where the head turns to look at the computer, to the left of the robot on screen. */
const COMPUTER_YAW = -0.72;
const COMPUTER_PITCH = 0.1;
/** Slightly towards the visitor, rather than straight along the body. */
const NEUTRAL_YAW = 0.12;

const POSES: Record<Mood, Pose> = {
  following: { follow: 1, yaw: 0, pitch: 0, roll: 0, lean: 0, drop: 0, elbow: 0, breath: 1, glow: 0.12 },
  curious: { follow: 1, yaw: 0, pitch: 0, roll: -0.13, lean: 0.04, drop: 0, elbow: 0.02, breath: 1, glow: 0.2 },
  looking: { follow: 0.3, yaw: COMPUTER_YAW, pitch: COMPUTER_PITCH, roll: 0, lean: 0.02, drop: 0, elbow: 0, breath: 1, glow: 0.14 },
  rest: { follow: 0, yaw: 0.18, pitch: 0.2, roll: -0.05, lean: 0.06, drop: 0.035, elbow: 0.07, breath: 0.55, glow: 0.07 },
};

/** Radians per unit of the 2D nod amplitude. */
const NOD_RAD = 0.028;
/** Welcome wave: timeline in seconds. Head first, then the arm, the hand, three waves, and back down. */
export const GREET = {
  total: 6.4,
  head: [0, 0.8, 5.1, 6.1],
  arm: [0.45, 1.9, 4.6, 6.1],
  open: [1.35, 2.1, 4.35, 5.1],
  waveFrom: 1.95,
  waveTo: 4.45,
  waves: 3,
};
/** Pose of the right arm while waving (radians). Tuned on screen. */
const WAVE = { shoulderX: -0.35, shoulderZ: 0.62, elbowX: -1.95, wristX: -0.1, wristY: 1.2, wristSwing: 0.32, shoulderSway: 0.05 };
const GREET_YAW = 0.32;
const GREET_PITCH = -0.1;

const smooth = (a: number, b: number, t: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** Rise over [a,b], fall over [c,d]. */
const window4 = (k: number[], t: number) => smooth(k[0], k[1], t) * (1 - smooth(k[2], k[3], t));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

export type MotionSnapshot = {
  mood: Mood;
  yaw: number;
  pitch: number;
  roll: number;
  lean: number;
  drop: number;
  elbow: number;
  breath: number;
  glow: number;
  nod: number;
  chestScaleY: number;
  headRotY: number;
  headRotX: number;
  headRotZ: number;
  frames: number;
  greet: number;
  wristRotZ: number;
  shoulderRotZ: number;
};

/**
 * Solves the pose of the rig from the mood and the pointer, with critically
 * damped channels so every change eases in and out, and the way back to the
 * neutral pose is gradual. Only rotates the named joints' groups about their
 * centres, plus a very small breathing scale of the chest.
 */
export class RobotMotion {
  private readonly rig: RobotRig;
  private readonly glow: { opacity: number };
  private yaw = NEUTRAL_YAW;
  private pitch = 0;
  private roll = 0;
  private lean = 0;
  private drop = 0;
  private elbow = 0;
  private breath = 1;
  private glowOpacity = 0.12;
  private nod = 0;
  private mood: Mood = "following";
  /** 0..1, how much of the rest posture is still in the pose (drives the slow wake-up). */
  private restAmt = 0;
  /** 0..1, how much control the welcome wave has; eases out when interrupted. */
  private greetLive = 0;
  frames = 0;

  constructor(rig: RobotRig, glow: { opacity: number }) {
    this.rig = rig;
    this.glow = glow;
  }

  /** Advances the pose by `dt` seconds. Returns true while something is still moving. */
  step(dt: number, time: number, input: MotionInput): boolean {
    this.frames += 1;
    const base = POSES[input.mood];
    const resting = input.mood === "rest";
    // Going to sleep is slow, waking up and following are quicker.
    this.restAmt = damp(this.restAmt, resting ? 1 : 0, 1.6, dt);
    const settling = this.restAmt > 0.05;
    const ease = resting ? 1.5 : settling ? 2 : 4.5;
    const follow = input.hasPointer ? base.follow : 0;

    // Pointer gaze: a clamped angle, asymmetric because the computer is on the left.
    const gazeYaw = clamp(NEUTRAL_YAW + input.gazeX * 0.55, -0.7, 0.7);
    const gazePitch = clamp(input.gazeY * 0.24, -0.2, 0.22);
    let yawT = NEUTRAL_YAW + (gazeYaw - NEUTRAL_YAW) * follow;
    let pitchT = gazePitch * follow;
    if (input.mood === "looking") {
      yawT = gazeYaw * (1 - 0.7) + base.yaw * 0.7;
      pitchT = gazePitch * 0.3 + base.pitch * 0.7;
      if (!input.hasPointer) {
        yawT = base.yaw * 0.7 + NEUTRAL_YAW * 0.3;
        pitchT = base.pitch * 0.7;
      }
    } else if (resting) {
      yawT = base.yaw;
      pitchT = base.pitch;
    }

    const gt = input.greet;
    this.greetLive = damp(this.greetLive, gt >= 0 && !resting ? 1 : 0, 3, dt);
    const gl = this.greetLive;
    const wHead = gt >= 0 ? window4(GREET.head, gt) * gl : 0;
    yawT += (GREET_YAW - yawT) * 0.8 * wHead;
    pitchT += (GREET_PITCH - pitchT) * 0.8 * wHead;

    // Targets without the idle sway decide whether the pose is "moving" (full frame rate);
    // the sway itself is slow and tiny, so it is rendered at the throttled breathing rate.
    const yawBase = yawT;
    const pitchBase = pitchT;
    // Tiny idle head movement, only while awake: about one degree.
    const idle = resting ? 0 : 1;
    const swayYaw = idle * (0.016 * Math.sin(time * 0.37) + 0.01 * Math.sin(time * 0.91 + 1));
    const swayPitch = idle * 0.01 * Math.sin(time * 0.53 + 2);
    yawT += swayYaw;
    pitchT += swayPitch;

    const follows = settling ? 2 : input.hasPointer ? 12 : 3;
    this.yaw = damp(this.yaw, yawT, resting ? ease : follows, dt);
    this.pitch = damp(this.pitch, pitchT, resting ? ease : follows, dt);
    this.roll = damp(this.roll, base.roll, ease, dt);
    this.lean = damp(this.lean, base.lean, ease, dt);
    this.drop = damp(this.drop, base.drop, ease, dt);
    this.elbow = damp(this.elbow, base.elbow, ease, dt);
    this.breath = damp(this.breath, base.breath, ease, dt);
    this.glowOpacity = damp(this.glowOpacity, base.glow + input.pulse * 0.3, input.pulse > 0.02 ? 12 : 3, dt);
    this.nod = input.nod;
    this.mood = input.mood;

    // Breathing: period about 4.2 s awake, 6.5 s at rest.
    const period = resting ? 6.5 : 4.2;
    const s = Math.sin((time / period) * Math.PI * 2);
    const b = this.breath;

    const { rig } = this;
    rig.chest.group.scale.set(1 + 0.0035 * s * b, 1 + 0.006 * s * b, 1 + 0.011 * s * b);
    rig.chest.group.rotation.y = this.yaw * 0.16;
    rig.spine.group.rotation.x = this.lean + 0.005 * s * b;
    rig.neck.group.rotation.set(this.pitch * 0.4, this.yaw * 0.4, this.roll * 0.4);
    rig.head.group.rotation.set(
      this.pitch * 0.6 + this.nod * NOD_RAD - 0.004 * s * b,
      this.yaw * 0.6,
      this.roll * 0.6,
    );
    const lift = 0.004 * s * b;
    rig.shoulderL.group.rotation.z = this.drop + lift;
    rig.shoulderR.group.rotation.z = -this.drop - lift;
    rig.elbowL.group.rotation.x = -this.elbow;
    rig.elbowR.group.rotation.x = -this.elbow;
    // The welcome wave layers over these (see applyGreeting), so start each frame from the base.
    rig.shoulderR.group.rotation.x = 0;
    rig.wristR.group.rotation.set(0, 0, 0);
    this.glow.opacity = this.glowOpacity;
    const waving = this.applyGreeting(gt, gl, s);
    if (waving) return true;

    return (
      Math.abs(yawBase - (this.yaw - swayYaw)) > 0.004 ||
      Math.abs(pitchBase - (this.pitch - swayPitch)) > 0.004 ||
      Math.abs(base.roll - this.roll) > 0.002 ||
      Math.abs(base.lean - this.lean) > 0.002 ||
      Math.abs(base.drop - this.drop) > 0.001 ||
      Math.abs(base.breath - this.breath) > 0.01 ||
      Math.abs(base.glow + input.pulse * 0.3 - this.glowOpacity) > 0.004 ||
      input.nod !== 0 ||
      input.greet >= 0 ||
      this.greetLive > 0.002
    );
  }

  /** Layers the welcome wave over the base pose on the right arm and hand. */
  private applyGreeting(t: number, live: number, breath: number): boolean {
    const { rig } = this;
    const hand = rig.handRigR;
    if (t < 0 && live < 0.002) {
      // Fingers back to the neutral hand: only touched while the wave leaves a trace.
      if (this.waveDirty) this.relaxHand(0);
      this.waveDirty = false;
      return false;
    }
    this.waveDirty = true;
    const wArm = (t >= 0 ? window4(GREET.arm, t) : 0) * live;
    const wOpen = (t >= 0 ? window4(GREET.open, t) : 0) * live;
    const swing =
      t >= GREET.waveFrom
        ? Math.sin(((t - GREET.waveFrom) / ((GREET.waveTo - GREET.waveFrom) / GREET.waves)) * Math.PI * 2) *
          smooth(GREET.waveFrom, GREET.waveFrom + 0.45, t) *
          (1 - smooth(GREET.waveTo - 0.5, GREET.waveTo, t))
        : 0;
    const lerp = (a: number, b: number, w: number) => a + (b - a) * w;
    const sR = rig.shoulderR.group.rotation;
    sR.x = lerp(sR.x, WAVE.shoulderX, wArm);
    sR.z = lerp(sR.z, WAVE.shoulderZ + WAVE.shoulderSway * swing, wArm);
    const eR = rig.elbowR.group.rotation;
    eR.x = lerp(eR.x, WAVE.elbowX, wArm);
    const wR = rig.wristR.group.rotation;
    wR.x = lerp(wR.x, WAVE.wristX, wArm);
    wR.z = lerp(wR.z, WAVE.wristSwing * swing, wArm);
    wR.y = lerp(wR.y, WAVE.wristY, wArm);
    this.relaxHand(wOpen, swing);
    void hand;
    void breath;
    return t >= 0 || live > 0.002;
  }

  private waveDirty = false;

  /** Open hand: fingers extend and spread a little; 0 restores the base curl. */
  private relaxHand(open: number, swing = 0) {
    const h = this.rig.handRigR;
    h.fingers.forEach((chain, i) => {
      const ripple = Math.sin(swing * 1.2 + i * 0.5) * 0.04 * open;
      chain[0].group.rotation.set(0.22 * open + ripple, 0, (i - 1.5) * -0.07 * open);
      chain[1].group.rotation.x = 0.34 * open + ripple;
      chain[2].group.rotation.x = 0.26 * open + ripple;
    });
    h.thumb[0].group.rotation.set(0.1 * open, 0, -0.35 * open);
    h.thumb[1].group.rotation.x = 0.2 * open;
  }

  snapshot(): MotionSnapshot {
    const { rig } = this;
    return {
      mood: this.mood,
      yaw: this.yaw,
      pitch: this.pitch,
      roll: this.roll,
      lean: this.lean,
      drop: this.drop,
      elbow: this.elbow,
      breath: this.breath,
      glow: this.glowOpacity,
      nod: this.nod,
      chestScaleY: rig.chest.group.scale.y,
      headRotY: rig.head.group.rotation.y,
      headRotX: rig.head.group.rotation.x,
      headRotZ: rig.head.group.rotation.z,
      frames: this.frames,
      greet: this.greetLive,
      wristRotZ: rig.wristR.group.rotation.z,
      shoulderRotZ: rig.shoulderR.group.rotation.z,
    };
  }
}
