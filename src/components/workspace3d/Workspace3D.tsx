import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace } from "three";
import { useTheme } from "../../context/theme";
import { Computer } from "./computer/Computer";
import { Lighting } from "./Lighting";
import { Robot } from "./robot/Robot";
import { useFinePointer, usePointerParallax } from "../workspace/usePointer";
import { disposeObject, ResourceTracker } from "./resources";
import type { WorkspaceHandle } from "./resources";

export interface Workspace3DProps {
  /** Called once, after the first frame has been rendered. */
  onReady: () => void;
  /** Called when the WebGL context is lost: the stage falls back to 2D. */
  onFail: () => void;
  onHandle: (handle: WorkspaceHandle | null) => void;
  /** `?debug=3d`: wireframes marking the future computer and robot volumes. */
  showGuides: boolean;
  /** `?view=`: fixed cameras used for screenshots and tests. */
  view: StageView;
}

export type StageView =
  | "stage"
  | "front"
  | "three"
  | "keys"
  | "robot-front"
  | "robot-side"
  | "robot-three"
  | "robot-hands";

/** The computer is built in real metres; this is the stylised hero scale (the 2D scene has it large). */
const COMPUTER_SCALE = 2.4;
const COMPUTER_X = -0.72;
const COMPUTER_YAW = 0.12;
/** The robot is 1.8 m tall; stylised hero scale, taller than the computer as in the 2D scene. */
const ROBOT_SCALE = 1.45;
const ROBOT_X = 0.95;
const ROBOT_YAW = -0.3;

/** True while the scene is on screen and the tab is visible. */
function useVisibility(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  useEffect(() => {
    const onChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return inView && tabVisible;
}

/** Soft contact-shadow disc. Also the first real texture, so disposal is exercised. */
function makeShadowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(0,0,0,0.6)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Pointer spring for the 3D head: still critically damped (no overshoot), about 3x quicker than the 2D one. */
const HEAD_SPRING = { stiffness: 300, damping: 30, mass: 0.6 };

function Floor({ tracker, dark }: { tracker: ResourceTracker; dark: boolean }) {
  const texture = useMemo(() => makeShadowTexture(), []);

  useEffect(() => {
    tracker.track(texture);
    return () => tracker.release(texture);
  }, [texture, tracker]);

  return (
    <>
      {/* Contact shade: kept inside the visible span (about +-1.7 m at this depth) so its
          faded rim never reaches the canvas edge. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[COMPUTER_X, 0.002, 0.1]} scale={[1, 0.75, 1]}>
        <circleGeometry args={[1.0, 64]} />
        <meshBasicMaterial map={texture} transparent opacity={dark ? 0.55 : 0.55} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[COMPUTER_X, 0.003, 0.22]} scale={[1, 0.6, 1]}>
        <circleGeometry args={[0.8, 48]} />
        <meshBasicMaterial map={texture} transparent opacity={dark ? 0.65 : 0.75} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROBOT_X, 0.0025, 0.05]} scale={[1, 0.7, 1]}>
        <circleGeometry args={[0.8, 48]} />
        <meshBasicMaterial map={texture} transparent opacity={dark ? 0.65 : 0.6} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Cast shadow of the key light. Its alpha is faded with distance from the middle of
          the stage, so the shadow dissolves instead of being cut by the plane or the canvas. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[7, 7]} />
        <shadowMaterial transparent opacity={dark ? 0.38 : 0.3} onBeforeCompile={fadeShadow} />
      </mesh>
    </>
  );
}

function fadeShadow(shader: { vertexShader: string; fragmentShader: string }) {
  shader.vertexShader = shader.vertexShader
    .replace("void main() {", "varying vec3 vStageW;\nvoid main() {")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvStageW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  shader.fragmentShader = shader.fragmentShader
    .replace("void main() {", "varying vec3 vStageW;\nvoid main() {")
    .replace(
      "gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );",
      "float r = length(vec2(vStageW.x / 1.55, (vStageW.z + 0.3) / 1.5));\n\tgl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) * (1.0 - smoothstep(0.5, 1.0, r)) );",
    );
}

/** Provisional volumes (metres) for the computer and the robot. Debug only. */
function Guides() {
  return (
    <>
      <mesh position={[-0.75, 0.45, 0]}>
        <boxGeometry args={[1.1, 0.9, 0.9]} />
        <meshBasicMaterial color="#8fd0c2" wireframe />
      </mesh>
      <mesh position={[0.95, 0.9, 0]}>
        <boxGeometry args={[0.6, 1.8, 0.4]} />
        <meshBasicMaterial color="#ff7a5c" wireframe />
      </mesh>
    </>
  );
}

const VIEWS: Record<StageView, { position: [number, number, number]; target: [number, number, number] }> = {
  stage: { position: [0, 1.3, 7], target: [0, 1.25, 0] },
  front: { position: [COMPUTER_X, 1.35, 5.4], target: [COMPUTER_X, 0.85, 0] },
  keys: { position: [COMPUTER_X, 0.95, 1.9], target: [COMPUTER_X, 0.18, 0.5] },
  three: { position: [COMPUTER_X + 3.3, 1.65, 4.8], target: [COMPUTER_X, 0.8, 0] },
  "robot-front": { position: [ROBOT_X, 1.45, 6.6], target: [ROBOT_X, 1.3, 0] },
  "robot-side": { position: [ROBOT_X + 6.6, 1.45, 0], target: [ROBOT_X, 1.3, 0] },
  "robot-hands": { position: [ROBOT_X + 0.45, 1.14, 1.15], target: [ROBOT_X + 0.45, 1.1, 0] },
  "robot-three": { position: [ROBOT_X + 3.9, 1.8, 5.3], target: [ROBOT_X, 1.3, 0] },
};

function Runtime({
  view,
  visible,
  tracker,
  onReady,
  onFail,
  onHandle,
}: {
  view: StageView;
  visible: boolean;
  tracker: ResourceTracker;
  onReady: () => void;
  onFail: () => void;
  onHandle: (handle: WorkspaceHandle | null) => void;
}) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const get = useThree((s) => s.get);
  const unmounting = useRef(false);
  const readySent = useRef(false);

  // Set synchronously on unmount, so the deliberate context loss that R3F
  // performs while tearing down is not mistaken for a real failure.
  useLayoutEffect(() => {
    unmounting.current = false;
    return () => {
      unmounting.current = true;
    };
  }, []);

  useEffect(() => {
    const { position, target } = VIEWS[view];
    camera.position.set(...position);
    camera.lookAt(...target);
    invalidate();
  }, [camera, invalidate, view]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = () => {
      if (!unmounting.current) onFail();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl, onFail]);

  // Frames are rendered on demand only; coming back into view needs one.
  useEffect(() => {
    if (visible) invalidate();
  }, [visible, invalidate]);

  useFrame((state) => {
    if (readySent.current) return;
    // Reveal only once the lighting is in place and the canvas has its real size,
    // so the stage never fades in unlit or at the wrong aspect.
    if (!state.scene.environment || state.size.width < 100) {
      state.invalidate();
      return;
    }
    readySent.current = true;
    requestAnimationFrame(() => {
      if (!unmounting.current) onReady();
    });
  });

  useEffect(() => {
    onHandle({ gl, tracker, getLoop: () => get().frameloop });
    return () => onHandle(null);
  }, [gl, tracker, get, onHandle]);

  // Belt and braces on top of R3F's own teardown: free everything we know of.
  useEffect(
    () => () => {
      disposeObject(scene);
      tracker.disposeAll();
    },
    [scene, tracker],
  );

  return null;
}

export default function Workspace3D({ onReady, onFail, onHandle, showGuides, view }: Workspace3DProps) {
  const dark = useTheme().theme === "dark";
  const wrapRef = useRef<HTMLDivElement>(null);
  const visible = useVisibility(wrapRef);
  const tracker = useMemo(() => new ResourceTracker(), []);
  const fine = useFinePointer();
  const [revealed, setRevealed] = useState(false);
  const handleReady = useCallback(() => {
    setRevealed(true);
    onReady();
  }, [onReady]);
  const pointer = usePointerParallax(fine, HEAD_SPRING);

  return (
    <div ref={wrapRef} className="h-full w-full" aria-hidden="true">
      <Canvas
        frameloop={visible ? "demand" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 28, near: 0.1, far: 40, position: [0, 1.05, 7] }}
        shadows
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent", pointerEvents: "none" }}
      >
        <Runtime
          view={view}
          visible={visible}
          tracker={tracker}
          onReady={handleReady}
          onFail={onFail}
          onHandle={onHandle}
        />
        <Lighting dark={dark} tracker={tracker} />
        {!view.startsWith("robot") && (
          <Computer
            tracker={tracker}
            position={[COMPUTER_X, 0, 0]}
            scale={COMPUTER_SCALE}
            yaw={view === "stage" ? COMPUTER_YAW : 0}
          />
        )}
        {(view === "stage" || view.startsWith("robot")) && (
          <Robot
            position={[ROBOT_X, 0, 0]}
            scale={ROBOT_SCALE}
            yaw={view === "stage" ? ROBOT_YAW : 0}
            animated={view === "stage"}
            visible={visible}
            ready={revealed}
            pointer={fine ? pointer : null}
          />
        )}
        <Floor tracker={tracker} dark={dark} />
        {showGuides && <Guides />}
      </Canvas>
    </div>
  );
}
