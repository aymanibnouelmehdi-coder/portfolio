import { useState } from "react";
import {
  AUTO_3D,
  hasLowMemory,
  hasWebGL2,
  readOverride,
  wantsDataSaving,
} from "./capabilities";
import type { ModeOverride, WorkspaceMode } from "./capabilities";
import { useMediaQuery } from "./useMediaQuery";

export interface ModeDecision {
  mode: WorkspaceMode;
  /** Human-readable cause, shown by the ?perf overlay. */
  reason: string;
}

interface Inputs {
  override: ModeOverride;
  wide: boolean;
  finePointer: boolean;
  reducedMotion: boolean;
}

/**
 * Hard limits (never bypassed, even by ?workspace=3d): prefers-reduced-motion
 * and WebGL2. Soft limits (width, pointer, memory, data saver) only apply to
 * the automatic policy, so 3D can still be inspected on a small window.
 */
function decide({ override, wide, finePointer, reducedMotion }: Inputs): ModeDecision {
  if (override === "2d") return { mode: "2d", reason: "forced 2D (?workspace=2d)" };
  if (reducedMotion) return { mode: "2d", reason: "prefers-reduced-motion" };

  const wants3d = override === "3d" || AUTO_3D;
  if (!wants3d) return { mode: "2d", reason: "automatic 3D disabled by this build (VITE_WORKSPACE_AUTO=0)" };
  if (!hasWebGL2()) return { mode: "2d", reason: "WebGL2 unavailable" };
  if (override === "3d") return { mode: "3d", reason: "forced 3D (?workspace=3d)" };

  if (!wide) return { mode: "2d", reason: "viewport under 1024px" };
  if (!finePointer) return { mode: "2d", reason: "touch or coarse pointer" };
  if (hasLowMemory()) return { mode: "2d", reason: "device memory under 4 GB" };
  if (wantsDataSaving()) return { mode: "2d", reason: "data saver on" };
  return { mode: "3d", reason: "automatic" };
}

export function useWorkspaceMode(): ModeDecision {
  const wide = useMediaQuery("(min-width: 1024px)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [override] = useState(readOverride);
  return decide({ override, wide, finePointer, reducedMotion });
}
