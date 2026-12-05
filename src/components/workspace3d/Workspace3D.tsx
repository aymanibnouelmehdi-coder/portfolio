import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace } from "three";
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
}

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
    gradient.addColorStop(0, "rgba(0,0,0,0.38)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Floor({ tracker }: { tracker: ResourceTracker }) {
  const texture = useMemo(() => makeShadowTexture(), []);

  useEffect(() => {
    tracker.track(texture);
    return () => tracker.release(texture);
  }, [texture, tracker]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
      <circleGeometry args={[1.9, 64]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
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

function Runtime({
  visible,
  tracker,
  onReady,
  onFail,
  onHandle,
}: {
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
    camera.lookAt(0, 0.9, 0);
    invalidate();
  }, [camera, invalidate]);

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

  useFrame(() => {
    if (readySent.current) return;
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

export default function Workspace3D({ onReady, onFail, onHandle, showGuides }: Workspace3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const visible = useVisibility(wrapRef);
  const tracker = useMemo(() => new ResourceTracker(), []);

  return (
    <div ref={wrapRef} className="h-full w-full" aria-hidden="true">
      <Canvas
        frameloop={visible ? "demand" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 28, near: 0.1, far: 40, position: [0, 1.05, 7] }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent", pointerEvents: "none" }}
      >
        <Runtime
          visible={visible}
          tracker={tracker}
          onReady={onReady}
          onFail={onFail}
          onHandle={onHandle}
        />
        <Floor tracker={tracker} />
        {showGuides && <Guides />}
      </Canvas>
    </div>
  );
}
