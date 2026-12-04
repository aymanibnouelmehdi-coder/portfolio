import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { StudyCore } from "./StudyCore";

export default function HeroScene() {
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");

  useEffect(() => {
    const onChange = () => setFrameloop(document.hidden ? "never" : "always");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return (
    <div className="h-full w-full" aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        camera={{ position: [0, 0.15, 4.6], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 5, 4]} intensity={1.35} color="#fff4ea" />
        <directionalLight position={[-4, -1, 2]} intensity={0.45} color="#8fd0c2" />
        <pointLight position={[0, 0.4, 2.2]} intensity={0.35} color="#ffb199" distance={8} />
        <StudyCore />
      </Canvas>
    </div>
  );
}
