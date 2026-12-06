/**
 * Decides which hero scene runs. 3D is the default on supported desktops
 * (wide viewport, fine pointer, WebGL2, motion allowed, enough memory, no data
 * saver). The 2D scene stays as the fallback for everything else and for any
 * failure. `?workspace=2d` forces 2D, `?workspace=3d` forces 3D past the soft
 * limits, and a build with VITE_WORKSPACE_AUTO=0 turns the automatic 3D off.
 */

export type WorkspaceMode = "2d" | "3d";
export type ModeOverride = WorkspaceMode | null;

export const AUTO_3D = import.meta.env.VITE_WORKSPACE_AUTO !== "0";

export function readParam(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

export function readOverride(): ModeOverride {
  const value = readParam("workspace");
  return value === "2d" || value === "3d" ? value : null;
}

/** `?perf` shows the measurement overlay; any value counts. */
export function readFlag(name: string): boolean {
  return readParam(name) !== null;
}

let webgl2: boolean | undefined;

/** One throw-away probe, cached; the context is released straight away. */
export function hasWebGL2(): boolean {
  if (webgl2 !== undefined) return webgl2;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl2 = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl2 = false;
  }
  return webgl2;
}

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Unknown (Safari, Firefox) counts as fine; only a known small value blocks. */
export function hasLowMemory(): boolean {
  const memory = (navigator as NavigatorHints).deviceMemory;
  return typeof memory === "number" && memory < 4;
}

export function wantsDataSaving(): boolean {
  return Boolean((navigator as NavigatorHints).connection?.saveData);
}
