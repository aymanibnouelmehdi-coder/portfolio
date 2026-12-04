/**
 * Character manifest — the single place that knows which assets draw the
 * computer and the robot. Phase 1 uses flat WebP layers; Phase 2 replaces
 * these entries with GLB paths and leaves the rest of the workspace alone.
 */
import computerSrc from "../../assets/characters/computer.webp";
import robotBodySrc from "../../assets/characters/robot-body.webp";
import robotHeadSrc from "../../assets/characters/robot-head.webp";

export const computerAsset = {
  src: computerSrc,
  width: 698,
  height: 768,
  /** CRT glass, as a share of the image (measured on the cut-out). */
  screen: { left: 18.8, top: 10.2, width: 63.3, height: 45.6 },
} as const;

export const robotAsset = {
  bodySrc: robotBodySrc,
  headSrc: robotHeadSrc,
  /** Full figure in source pixels. */
  width: 279,
  height: 871,
  /** Head layer box and neck pivot, in source pixels. */
  head: { x: 90, y: 0, width: 95, height: 118 },
  pivot: { x: 47, y: 114 },
  /** Body layer starts below the head. */
  bodyTop: 114,
} as const;
