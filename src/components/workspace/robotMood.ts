import type { WorkspaceState } from "./workspaceStore";

/**
 * What the robot is doing, derived from the shared workspace store. Used by
 * both the 2D puppet and the 3D rig, so the Phase 1 behaviour is defined once.
 */
export type Mood = "following" | "curious" | "looking" | "rest";

export function moodOf(s: Pick<WorkspaceState, "resting" | "curious" | "section">): Mood {
  if (s.resting) return "rest";
  if (s.curious) return "curious";
  if (s.section === "projects" || s.section === "certifications") return "looking";
  return "following";
}

/** How much of the pointer the head follows (1 = fully, 0 = not at all). */
export const MOOD_FOLLOW: Record<Mood, number> = { following: 1, curious: 1, looking: 0.3, rest: 0 };
/** Head bias towards the computer while a project or certificate is shown (2D degrees). */
export const MOOD_LOOK_BIAS: Record<Mood, number> = { following: 0, curious: 0, looking: -7, rest: 0 };
/** Head tilt when the pointer is over a link or button (2D degrees). */
export const MOOD_TILT: Record<Mood, number> = { following: 0, curious: 8, looking: 0, rest: 0 };

/** Short nod on arrival, on each section change and on each in-page click. */
export const NOD = { keys: [0, 4, 0], duration: 0.7 };
/** The two small nods shortly after the page loads. */
export const INTRO_NOD = { delayMs: 1500, keys: [0, 5, 0, 3, 0], duration: 1.3 };

/** Samples an ease-in-out keyframe track at `t` (0..1), keys evenly spaced. */
export function sampleKeyframes(keys: number[], t: number): number {
  if (t <= 0) return keys[0];
  if (t >= 1) return keys[keys.length - 1];
  const f = t * (keys.length - 1);
  const i = Math.floor(f);
  const u = f - i;
  const e = u * u * (3 - 2 * u);
  return keys[i] + (keys[i + 1] - keys[i]) * e;
}
