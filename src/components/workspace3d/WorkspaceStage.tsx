import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import type { ComponentType } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { useFinePointer } from "../workspace/usePointer";
import { useWorkspaceInput } from "../workspace/useWorkspaceInput";
import { Boundary } from "./Boundary";
import { readFlag, readParam } from "./capabilities";
import { whenIdle } from "./idle";
import { PerfOverlay } from "./PerfOverlay";
import type { WorkspaceHandle } from "./resources";
import type { StageView, Workspace3DProps } from "./Workspace3D";
import { getTestHook } from "./testHook";
import { useWorkspaceMode } from "./useWorkspaceMode";
import type { ModeDecision } from "./useWorkspaceMode";

const DigitalWorkspace = lazy(() => import("../workspace/DigitalWorkspace"));

const FADE_MS = 500;
const VIEW_NAMES: string[] = [
  "front",
  "three",
  "keys",
  "robot-front",
  "robot-side",
  "robot-three",
  "robot-hands",
];

function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <>
      <div className="relative mx-auto aspect-square w-full max-w-[380px] sm:max-w-[460px] lg:max-w-[520px]">
        {children}
      </div>
      <p className="text-center font-mono text-[11px] tracking-wide text-faint">{caption}</p>
    </>
  );
}

/** The Phase 1 scene, unchanged, filling the frame. */
function Layer2D() {
  return (
    <div className="absolute inset-0">
      <Suspense fallback={null}>
        <DigitalWorkspace />
      </Suspense>
    </div>
  );
}

/**
 * The 3D scene on supported desktops. The frame keeps its square footprint
 * while the chunk loads, so nothing shifts, and the canvas fades in once it is
 * lit and sized. There is no 2D poster here: the old 2D robot is only ever
 * shown by the 2D mode, which is the fallback for failures and unsupported devices.
 */
function Stage3D({
  guides,
  view,
  onFail,
  onHandle,
}: {
  guides: boolean;
  view: StageView;
  onFail: () => void;
  onHandle: (handle: WorkspaceHandle | null) => void;
}) {
  const [armed, setArmed] = useState(false);
  // Loaded by hand rather than with lazy(): a failed chunk fetch is caught here
  // and handled, instead of surfacing as a render error and an unhandled rejection.
  const [loaded, setLoaded] = useState<{ View: ComponentType<Workspace3DProps> } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => whenIdle(() => setArmed(true), 300), []);

  useEffect(() => {
    if (!armed) return;
    let live = true;
    import("./Workspace3D").then(
      (m) => {
        if (live) setLoaded({ View: m.default });
      },
      () => {
        if (live) onFail();
      },
    );
    return () => {
      live = false;
    };
  }, [armed, onFail]);

  const handleReady = useCallback(() => setReady(true), []);

  return (
    <Frame caption="A 3D desk terminal and a robot that follows the pointer.">
      {loaded && (
        <Boundary onError={onFail}>
          <Suspense fallback={null}>
            <div
              className={`pointer-events-none absolute inset-0 transition-opacity ${
                ready ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDuration: `${FADE_MS}ms` }}
            >
              <loaded.View
                onReady={handleReady}
                onFail={onFail}
                onHandle={onHandle}
                showGuides={guides}
                view={view}
              />
            </div>
          </Suspense>
        </Boundary>
      )}
    </Frame>
  );
}

export function WorkspaceStage() {
  const decision = useWorkspaceMode();
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const [failed, setFailed] = useState(false);
  const [handle, setHandle] = useState<WorkspaceHandle | null>(null);
  const [perf] = useState(() => readFlag("perf"));
  const [guides] = useState(() => readParam("debug") === "3d");
  const [view] = useState<StageView>(() => {
    const value = readParam("view");
    return VIEW_NAMES.includes(value as StageView) ? (value as StageView) : "stage";
  });

  useWorkspaceInput(reduce === false, fine);
  useEffect(() => {
    getTestHook(); // creates the `?perf` test hook, whatever the mode
  }, []);

  const onFail = useCallback(() => setFailed(true), []);
  const onHandle = useCallback(
    (next: WorkspaceHandle | null) => {
      setHandle(next);
      if (next) getTestHook()?.handles.push(next);
    },
    [],
  );

  const effective: ModeDecision =
    failed && decision.mode === "3d"
      ? { mode: "2d", reason: "3D failed, back on 2D" }
      : decision;

  const caption2d =
    reduce === true
      ? "A still view, shown because motion is reduced."
      : "A 2D desk scene. Move the pointer over it.";

  return (
    <>
      {effective.mode === "3d" ? (
        <Stage3D guides={guides} view={view} onFail={onFail} onHandle={onHandle} />
      ) : (
        <Frame caption={caption2d}>
          <Layer2D />
        </Frame>
      )}
      {perf && <PerfOverlay decision={effective} handle={handle} />}
    </>
  );
}
