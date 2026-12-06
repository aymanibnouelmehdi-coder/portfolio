import { useEffect, useMemo } from "react";
import { buildRobot } from "./buildRobot";

/**
 * Static robot. It only places the model; nothing moves yet. `built.rig` is the
 * handle the animation step will use.
 */
export function Robot({
  position,
  scale,
  yaw,
}: {
  position: [number, number, number];
  scale: number;
  yaw: number;
}) {
  const built = useMemo(() => buildRobot(), []);
  useEffect(() => () => built.dispose(), [built]);

  return (
    <group position={position} rotation={[0, yaw, 0]} scale={scale}>
      <primitive object={built.root} />
    </group>
  );
}
