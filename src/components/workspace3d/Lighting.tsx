import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { BoxGeometry, Mesh, MeshBasicMaterial, PMREMGenerator } from "three";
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
    // Two soft boxes added to the stock room: a wide one high on the left (broad
    // sheen on the helmet and CRT glass) and a thin vertical strip on the right
    // (a crisp edge highlight on the visor and armor). Values above 1 are what
    // makes a reflection read as light rather than as a grey patch.
    const softbox = (w: number, h: number, x: number, y: number, z: number, level: number) => {
      const material = new MeshBasicMaterial({ color: 0xffffff });
      material.color.setScalar(level);
      const mesh = new Mesh(new BoxGeometry(w, h, 0.1), material);
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 1.2, 0);
      room.add(mesh);
    };
    softbox(5, 2.6, -4.2, 5.4, 3.5, 5);
    softbox(0.7, 5, 5.2, 3.2, 1.2, 4);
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
    scene.environmentIntensity = dark ? 0.55 : 0.5;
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
      {/* Key: high and nearly frontal, so shadows fall behind the objects instead of
          sideways across the floor (the old 2.4 m side offset threw them out of frame). */}
      <directionalLight
        castShadow
        position={[0.4, 5.5, 3.0]}
        intensity={dark ? 1.35 : 1.55}
        color={dark ? "#e6edff" : "#fff0d8"}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.4}
        shadow-camera-near={2}
        shadow-camera-far={11}
        shadow-bias={-0.0004}
        shadow-radius={6}
        shadow-blurSamples={12}
        shadow-normalBias={0.012}
      />
      {/* Soft fill from the opposite side, lifts the shaded half without a second shadow. */}
      <hemisphereLight args={[dark ? "#b9c8ff" : "#f4f0e6", dark ? "#1a1d26" : "#d8d2c4", dark ? 0.35 : 0.3]} />
      {/* Rims: cool edge on the computer side, and a neutral one behind the robot. */}
      <directionalLight
        position={[-3.2, 1.8, -2.4]}
        intensity={dark ? 0.6 : 0.3}
        color={dark ? "#7fdcf0" : "#d6ecff"}
      />
      <directionalLight
        position={[3.4, 2.6, -2.6]}
        intensity={dark ? 0.85 : 0.55}
        color={dark ? "#cfe6ff" : "#ffffff"}
      />
      <pointLight
        position={[-0.75, 0.3, 1.4]}
        intensity={dark ? 0.9 : 0.3}
        distance={3.2}
        decay={2}
        color="#9dffb5"
      />
      {/* A whisper of cyan on the armor around the neck ring. */}
      <pointLight position={[0.9, 2.2, 0.55]} intensity={dark ? 0.7 : 0.25} distance={1.3} decay={2} color="#4fe8ff" />
    </>
  );
}
