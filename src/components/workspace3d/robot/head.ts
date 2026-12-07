import { SphereGeometry, TorusGeometry, Mesh } from "three";
import { Joint, V } from "./joint";
import type { RobotMaterials } from "./materials";

/** Helmet, visor, ear modules, neck column and the cyan ring. Origin of the helmet: (0, 1.665, 0.005). */
export function buildHead(head: Joint, neck: Joint, m: RobotMaterials) {
  const c = V(0, 1.665, 0.005);

  // Glossy black shell.
  const shell = head.mesh(new SphereGeometry(0.1, 36, 24), m.helmet, c);
  shell.scale.set(1, 1.14, 1.12);

  // Dark visor, set into a steel bezel.
  const visorGeo = new SphereGeometry(0.1, 30, 16, Math.PI * 0.14, Math.PI * 0.72, Math.PI * 0.3, Math.PI * 0.34);
  const visor = head.mesh(visorGeo, m.visor, c, false);
  visor.scale.set(1.014, 1.145, 1.135);
  const bezelGeo = new SphereGeometry(0.1, 30, 16, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.28, Math.PI * 0.38);
  const bezel = head.mesh(bezelGeo, m.steel, c, false);
  bezel.scale.set(1.006, 1.14, 1.128);

  // Ear modules: graphite disc, white shell.
  for (const s of [-1, 1]) {
    head.ball(V(0.098 * s, 1.655, -0.007), 0.034, m.armor, [0.5, 1.05, 1], 18);
    head.axle(V(0.108 * s, 1.653, -0.007), 0.022, 0.014, m.graphite, "x", 24);
    head.axle(V(0.114 * s, 1.653, -0.007), 0.012, 0.006, m.steel, "x", 20);
  }

  // Chin guard and a seam around the back of the helmet.
  head.ball(V(0, 1.567, 0.035), 0.042, m.armorShade, [1, 0.4, 1], 20);
  const seam = new Mesh(new TorusGeometry(0.1, 0.0022, 4, 32, Math.PI), m.dark);
  seam.scale.set(1, 1.14, 1.12);
  seam.rotation.set(0, Math.PI / 2, 0);
  seam.castShadow = false;
  head.add(seam, V(0, 1.665, 0.005));

  // Neck: graphite column of stacked rings, cyan ring on top of the collar.
  neck.seg(V(0, 1.44, 0), V(0, 1.575, 0), 0.046, 0.04, m.graphite, 24);
  for (let i = 0; i < 3; i += 1) {
    const r = new Mesh(new TorusGeometry(0.043, 0.0042, 5, 24), m.dark);
    r.rotation.x = Math.PI / 2;
    r.castShadow = false;
    neck.add(r, V(0, 1.468 + i * 0.019, 0));
  }
  const ring = new Mesh(new TorusGeometry(0.064, 0.0085, 8, 40), m.ring);
  ring.rotation.x = Math.PI / 2;
  ring.name = "neck-ring";
  neck.add(ring, V(0, 1.548, 0));
  const glow = new Mesh(new TorusGeometry(0.064, 0.022, 6, 32), m.glow);
  glow.rotation.x = Math.PI / 2;
  glow.name = "neck-glow";
  neck.add(glow, V(0, 1.548, 0));
}
