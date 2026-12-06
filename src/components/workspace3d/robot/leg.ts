import { Joint, V, profile } from "./joint";
import type { RobotMaterials } from "./materials";
import { TorusGeometry, Mesh } from "three";

/**
 * Foot: articulated look, with a graphite sole and tread plate, a white upper,
 * a toe cap and a heel block. Modelled around the ankle joint, `s` is -1 or 1.
 */
function buildFoot(ankle: Joint, s: number, m: RobotMaterials) {
  const x = ankle.world.x;
  const at = (dx: number, y: number, z: number) => V(x + dx, y, z);
  // Sole and tread plate.
  ankle.rbox(at(0, 0.014, 0.05), 0.098, 0.028, 0.27, 0.012, m.dark, [0, 0, 0], 1);
  ankle.rbox(at(0, 0.0035, 0.052), 0.1, 0.01, 0.275, 0.005, m.rubber, [0, 0, 0], 1);
  // Upper shell, rising from the toe to the instep.
  ankle.rbox(at(0, 0.052, 0.02), 0.092, 0.05, 0.18, 0.022, m.armor, [0, 0, 0], 2);
  ankle.rbox(at(0, 0.036, 0.125), 0.086, 0.045, 0.085, 0.022, m.armor, [-0.28, 0, 0], 1); // toe cap
  ankle.rbox(at(0, 0.05, -0.05), 0.09, 0.07, 0.07, 0.022, m.armor, [0.0, 0, 0], 1); // heel block
  // Toe hinge band and arch gap.
  ankle.rbox(at(0, 0.034, 0.088), 0.09, 0.008, 0.012, 0.003, m.graphite, [-0.1, 0, 0], 1);
  ankle.rbox(at(0, 0.027, 0.0), 0.096, 0.014, 0.03, 0.005, m.dark, [0, 0, 0], 1);
  // Ankle: graphite ball and two sleeves, small steel pin on each side.
  ankle.ball(at(0, 0.097, -0.005), 0.034, m.graphite, [1, 1, 1], 20);
  for (const side of [-1, 1]) ankle.axle(at(0.037 * side, 0.095, -0.005), 0.014, 0.008, m.steel, "x", 18);
  void s;
}

/** One leg: hip, thigh armour, knee mechanism, shin armour, ankle and foot. */
export function buildLeg(hip: Joint, knee: Joint, ankle: Joint, s: number, m: RobotMaterials) {
  const h = hip.world;
  const k = knee.world;
  const a = ankle.world;

  // Thigh: graphite core, tapered white shell, front plate.
  hip.seg(h.clone().add(V(0, -0.03, 0)), k, 0.055, 0.042, m.graphite, 24);
  hip.shell(
    h.clone().add(V(0, -0.045, 0)),
    k.clone().add(V(0, 0.045, 0)),
    profile([[0, 0.066], [0.2, 0.077], [0.65, 0.063], [1, 0.054]]),
    m.armor,
    14,
    32,
  );
  hip.panel(h.clone().add(V(0, -0.07, 0.01)), k.clone().add(V(0, 0.06, 0.01)), 0.081, 0.062, V(0, 0, 1), 1.0, m.armorShade, 18);
  // Dark gap rings at both ends of the thigh shell.
  for (const [y, r] of [[-0.05, 0.062], [0.405, 0.052]] as const) {
    const ring = new Mesh(new TorusGeometry(r, 0.004, 5, 24), m.dark);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    hip.add(ring, V(h.x, y > 0 ? k.y + 0.052 : h.y + y, h.z));
  }

  // Thigh detail: side plates, mid band, rear actuator.
  for (const side of [-1, 1]) {
    hip.rbox(V(h.x + side * 0.066, h.y - 0.2, h.z), 0.014, 0.2, 0.08, 0.006, m.armorShade, [0, 0, 0], 1);
  }
  hip.rbox(V(h.x, h.y - 0.22, h.z - 0.052), 0.034, 0.22, 0.026, 0.01, m.graphite, [0, 0, 0], 1);
  hip.rbox(V(h.x, h.y - 0.2, h.z + 0.07), 0.07, 0.014, 0.012, 0.005, m.dark, [0, 0, 0], 1);
  // Hip joint ball.
  hip.ball(V(h.x, h.y - 0.01, h.z), 0.05, m.graphite, [1, 1, 1], 16);

  // Knee: hinge pin, kneecap, side covers.
  knee.axle(k, 0.043, 0.11, m.graphite, "x", 16);
  for (const side of [-1, 1]) {
    knee.axle(V(k.x + side * 0.058, k.y, k.z), 0.03, 0.01, m.armorShade, "x", 14);
    knee.axle(V(k.x + side * 0.064, k.y, k.z), 0.014, 0.006, m.steel, "x", 10);
  }
  knee.ball(V(k.x, k.y + 0.005, k.z + 0.046), 0.043, m.armor, [1.05, 0.92, 0.62], 16);

  // Shin: tapered shell with a calf bulge at the back and a front guard.
  knee.seg(k.clone().add(V(0, -0.03, 0)), a.clone().add(V(0, 0.04, 0)), 0.04, 0.03, m.graphite, 20);
  knee.shell(
    k.clone().add(V(0, -0.055, 0)),
    a.clone().add(V(0, 0.05, 0)),
    profile([[0, 0.05], [0.28, 0.057], [0.7, 0.042], [1, 0.034]]),
    m.armor,
    14,
    32,
  );
  knee.ball(V(k.x, k.y - 0.15, k.z - 0.04), 0.05, m.armor, [0.88, 2.0, 0.68], 16); // calf
  knee.panel(k.clone().add(V(0, -0.07, 0.012)), a.clone().add(V(0, 0.08, 0.012)), 0.06, 0.04, V(0, 0, 1), 0.9, m.armorShade, 16);
  // Shin side rails.
  for (const side of [-1, 1]) {
    knee.rbox(V(k.x + side * 0.05, k.y - 0.2, k.z), 0.012, 0.24, 0.05, 0.005, m.graphite, [0, 0, 0], 1);
  }
  // Bellows rings above the ankle.
  for (let i = 0; i < 3; i += 1) {
    const ring = new Mesh(new TorusGeometry(0.035, 0.0035, 5, 20), m.dark);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    knee.add(ring, V(a.x, a.y + 0.052 + i * 0.011, a.z));
  }

  buildFoot(ankle, s, m);
}
