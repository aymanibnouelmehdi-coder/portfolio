import {
  AdditiveBlending,
  DoubleSide,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
} from "three";

export function makeMaterials() {
  const cream = new MeshPhysicalMaterial({
    color: "#d9cba0",
    roughness: 0.52,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });
  const creamShade = new MeshPhysicalMaterial({
    color: "#c8b88e",
    roughness: 0.6,
    clearcoat: 0.15,
    clearcoatRoughness: 0.5,
  });
  const bezel = new MeshPhysicalMaterial({
    color: "#0e0f11",
    roughness: 0.5,
    specularIntensity: 0.3,
    clearcoat: 0.1,
    clearcoatRoughness: 0.4,
  });
  const trim = new MeshStandardMaterial({ color: "#26282c", roughness: 0.55, metalness: 0.5 });
  const rubber = new MeshStandardMaterial({ color: "#101113", roughness: 0.85 });
  const keyGrey = new MeshPhysicalMaterial({
    color: "#6f6d67",
    roughness: 0.5,
    clearcoat: 0.2,
    clearcoatRoughness: 0.5,
  });
  const keyDark = new MeshPhysicalMaterial({
    color: "#1c1d20",
    roughness: 0.42,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
  });
  const brass = new MeshStandardMaterial({ color: "#a98443", roughness: 0.35, metalness: 0.9 });
  const led = new MeshBasicMaterial({ color: "#8dffa8", toneMapped: false });
  // Black, additive: adds only the specular reflection, so the screen behind stays clear.
  const glassReflect = new MeshPhysicalMaterial({
    color: "#000000",
    roughness: 0.3,
    metalness: 0,
    specularIntensity: 0.34,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
  });
  return { cream, creamShade, bezel, trim, rubber, keyGrey, keyDark, brass, led, glassReflect };
}

export type Mats = ReturnType<typeof makeMaterials>;

