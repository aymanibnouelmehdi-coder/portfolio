import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { disposeObject } from "./resources";
import type { ResourceTracker } from "./resources";

/**
 * Studio lighting: a procedural room for reflections (no HDR file to download),
 * one shadow-casting key light, a cool rim, and a faint green spill from the
 * screen. Dark and light themes change intensities and tints, nothing is rebuilt.
 */
export function Lighting({ dark, tracker }: { dark: boolean; tracker: ResourceTracker }) {
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const { gl, scene } = get();
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    generator.dispose();
    disposeObject(room);
    tracker.track(target);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      tracker.release(target);
    };
  }, [get, tracker]);

  useEffect(() => {
    const { gl, scene } = get();
    scene.environmentIntensity = dark ? 0.5 : 0.55;
    gl.toneMappingExposure = dark ? 0.95 : 0.9;
    invalidate();
  }, [get, dark, invalidate]);

  // The scene is static: render the shadow map once, then keep it.
  useEffect(() => {
    const { gl } = get();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [get]);

  return (
    <>
      <directionalLight
        castShadow
        position={[2.4, 4.2, 3.4]}
        intensity={dark ? 1.45 : 1.7}
        color={dark ? "#e3ebff" : "#ffe9c8"}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-2.2}
        shadow-camera-right={2.2}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-1.6}
        shadow-camera-near={1}
        shadow-camera-far={12}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012}
        shadow-radius={5}
      />
      <directionalLight
        position={[-3.2, 1.8, -2.4]}
        intensity={dark ? 0.8 : 0.4}
        color={dark ? "#6fe3ff" : "#d6ecff"}
      />
      <pointLight
        position={[-0.75, 0.3, 1.4]}
        intensity={dark ? 1.0 : 0.35}
        distance={3.2}
        decay={2}
        color="#9dffb5"
      />
    </>
  );
}
