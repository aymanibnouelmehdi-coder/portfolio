import { workspaceStore } from "../workspace/workspaceStore";
import { readFlag } from "./capabilities";
import type { WorkspaceHandle } from "./resources";

export interface TestHook {
  handles: WorkspaceHandle[];
  store: typeof workspaceStore;
  /** Text currently shown on the 3D screen. */
  screenLines?: () => string[];
  /** Current pose of the robot (angles in radians), once it is animated. */
  /** Starts the welcome wave, or freezes it at a time in seconds (null releases). */
  greet?: (t?: number | null) => void;
  robot?: () => Record<string, number | string>;
}

/** Only exists with `?perf`: lets the browser tests drive and read the scene. */
export function getTestHook(): TestHook | null {
  if (!readFlag("perf")) return null;
  const w = window as unknown as { __workspace3d?: TestHook };
  w.__workspace3d ??= { handles: [], store: workspaceStore };
  return w.__workspace3d;
}
