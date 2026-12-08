import {
  AdditiveBlending,
  DoubleSide,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
} from "three";

/** Materials of the robot. The cyan ring is the only emissive part. */
export function makeRobotMaterials() {
  const armor = new MeshPhysicalMaterial({
    color: "#dcdcd6",
    roughness: 0.34,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    side: DoubleSide,
  });
  const armorShade = new MeshPhysicalMaterial({
    color: "#c8c9c4",
    roughness: 0.4,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    side: DoubleSide,
  });
  const helmet = new MeshPhysicalMaterial({
    color: "#0f1114",
    roughness: 0.14,
    metalness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const visor = new MeshPhysicalMaterial({
    color: "#000000",
    roughness: 0,
    metalness: 1,
    specularIntensity: 0.8,
    clearcoat: 1,
    clearcoatRoughness: 0,
  });
  const graphite = new MeshStandardMaterial({ color: "#3a3d44", roughness: 0.48, metalness: 0.65 });
  const dark = new MeshStandardMaterial({ color: "#15171b", roughness: 0.6, metalness: 0.5 });
  const steel = new MeshStandardMaterial({ color: "#8d949e", roughness: 0.3, metalness: 0.95 });
  const rubber = new MeshStandardMaterial({ color: "#0e0f11", roughness: 0.85 });
  const ring = new MeshBasicMaterial({ color: "#4fe8ff", toneMapped: false });
  const glow = new MeshBasicMaterial({
    color: "#22d3ee",
    transparent: true,
    opacity: 0.12,
    blending: AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  return { armor, armorShade, helmet, visor, graphite, dark, steel, rubber, ring, glow };
}

export type RobotMaterials = ReturnType<typeof makeRobotMaterials>;
