import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils } from "three";
import type { Group } from "three";

function Marker({
  radius,
  speed,
  phase,
  color,
}: {
  radius: number;
  speed: number;
  phase: number;
  color: string;
}) {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * speed + phase;
  });

  return (
    <group ref={ref} rotation={[0.4, 0, 0.2]}>
      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
      </mesh>
    </group>
  );
}

/** A cut-open study model: one solid, one wire shell, one orbit. */
export function StudyCore() {
  const groupRef = useRef<Group>(null);
  const pointer = useThree((state) => state.pointer);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const ease = 1 - Math.pow(0.001, delta);
    group.rotation.y += delta * 0.22;
    group.rotation.x = MathUtils.lerp(group.rotation.x, pointer.y * -0.4, ease);
    group.rotation.z = MathUtils.lerp(group.rotation.z, pointer.x * 0.25, ease);
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial
          color="#d85a3c"
          metalness={0.62}
          roughness={0.32}
          flatShading
        />
      </mesh>

      <mesh>
        <dodecahedronGeometry args={[1.22, 0]} />
        <meshBasicMaterial color="#f0d7c4" wireframe transparent opacity={0.28} />
      </mesh>

      <mesh rotation={[Math.PI / 2.35, 0.4, 0.15]}>
        <torusGeometry args={[1.72, 0.012, 12, 96]} />
        <meshStandardMaterial color="#d9c4a4" metalness={0.55} roughness={0.35} />
      </mesh>

      <Marker radius={1.72} speed={0.35} phase={0} color="#f4efe6" />
      <Marker radius={1.72} speed={0.35} phase={2.1} color="#8fd0c2" />
      <Marker radius={1.72} speed={0.35} phase={4.2} color="#e7b8a8" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]}>
        <ringGeometry args={[0.72, 1.05, 64]} />
        <meshBasicMaterial color="#e25b3a" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
