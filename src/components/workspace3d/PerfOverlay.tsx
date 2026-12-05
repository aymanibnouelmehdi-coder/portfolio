import { useEffect, useState } from "react";
import type { ModeDecision } from "./useWorkspaceMode";
import type { WorkspaceHandle } from "./resources";

interface Snapshot {
  frame: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number;
  tracked: number;
  textureKb: number;
  loop: string;
}

function read(handle: WorkspaceHandle): Snapshot {
  const { render, memory, programs } = handle.gl.info;
  return {
    frame: render.frame,
    calls: render.calls,
    triangles: render.triangles,
    geometries: memory.geometries,
    textures: memory.textures,
    programs: programs?.length ?? 0,
    tracked: handle.tracker.count,
    textureKb: Math.round(handle.tracker.estimatedTextureBytes() / 1024),
    loop: handle.getLoop(),
  };
}

const heap = () =>
  (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize;

/** `?perf`: what the scene is doing, with the limits of each number spelled out. */
export function PerfOverlay({
  decision,
  handle,
}: {
  decision: ModeDecision;
  handle: WorkspaceHandle | null;
}) {
  const [snap, setSnap] = useState<Snapshot | null>(null);

  useEffect(() => {
    if (!handle) return;
    const id = window.setInterval(() => setSnap(read(handle)), 500);
    return () => window.clearInterval(id);
  }, [handle]);

  const heapBytes = heap();
  const current = handle ? snap : null;

  return (
    <pre className="pointer-events-none fixed bottom-3 left-3 z-[70] max-w-[min(92vw,360px)] whitespace-pre-wrap rounded bg-black/75 px-2.5 py-2 font-mono text-[10px] leading-4 text-[#b4f2bd]">
      {[
        `mode: ${decision.mode} — ${decision.reason}`,
        `viewport ${window.innerWidth}x${window.innerHeight} @${window.devicePixelRatio}x`,
        current
          ? [
              `loop: ${current.loop}   frames rendered: ${current.frame}`,
              `last frame: ${current.calls} calls, ${current.triangles} triangles`,
              `three objects: ${current.geometries} geometries, ${current.textures} textures, ${current.programs} programs`,
              `tracked resources: ${current.tracked}, textures ~${current.textureKb} KB (estimate)`,
            ].join("\n")
          : "3D scene: not running",
        heapBytes ? `JS heap: ${(heapBytes / 1048576).toFixed(1)} MB (Chrome only)` : null,
        "GPU memory cannot be read from a page; counts are three.js objects.",
      ]
        .filter(Boolean)
        .join("\n")}
    </pre>
  );
}
