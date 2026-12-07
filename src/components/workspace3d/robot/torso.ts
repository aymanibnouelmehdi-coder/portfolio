import { TorusGeometry, Mesh } from "three";
import { Joint, V } from "./joint";
import type { RobotMaterials } from "./materials";

/** Chest plates (chest joint), segmented waist (spine joint), pelvis and hip sockets (pelvis joint). */
export function buildTorso(chest: Joint, spine: Joint, pelvis: Joint, m: RobotMaterials) {
  // --- Chest: flat armour plates separated by dark seams, not rounded muscle.
  chest.rbox(V(0, 1.335, -0.005), 0.31, 0.19, 0.185, 0.03, m.armor, [0, 0, 0], 2);
  for (const s of [-1, 1]) {
    chest.rbox(V(0.092 * s, 1.34, 0.083), 0.113, 0.148, 0.03, 0.014, m.armor, [0, -0.16 * s, 0], 2);
    chest.rbox(V(0.092 * s, 1.34, 0.07), 0.108, 0.14, 0.016, 0.006, m.dark, [0, -0.16 * s, 0], 1);
    // Shoulder yoke: a plate that joins the chest to the shoulder cap.
    chest.rbox(V(0.17 * s, 1.425, 0), 0.1, 0.028, 0.115, 0.012, m.armor, [0, 0, -0.18 * s], 2);
  }
  chest.rbox(V(0, 1.335, 0.095), 0.07, 0.17, 0.026, 0.01, m.armorShade, [0, 0, 0], 1);
  chest.rbox(V(0, 1.425, 0.04), 0.3, 0.012, 0.1, 0.004, m.dark, [0, 0, 0], 1);
  chest.rbox(V(0, 1.36, -0.08), 0.28, 0.15, 0.1, 0.03, m.armor, [0, 0, 0], 1);
  chest.rbox(V(0, 1.21, -0.1), 0.17, 0.18, 0.06, 0.02, m.armorShade, [0, 0, 0], 1);
  chest.rbox(V(0, 1.45, 0), 0.15, 0.04, 0.11, 0.015, m.graphite, [0, 0, 0], 1);

  // --- Waist: three overlapping ribs on a graphite core, with dark bands between.
  spine.seg(V(0, 0.99, 0), V(0, 1.16, 0), 0.098, 0.105, m.graphite, 28);
  for (let i = 0; i < 3; i += 1) {
    spine.rbox(V(0, 1.215 - i * 0.05, 0), 0.26 - i * 0.025, 0.042, 0.165 - i * 0.01, 0.014, m.armor, [0, 0, 0], 1);
    spine.rbox(V(0, 1.188 - i * 0.05, 0), 0.25 - i * 0.025, 0.008, 0.16 - i * 0.01, 0.003, m.dark, [0, 0, 0], 1);
  }
  for (let i = 0; i < 4; i += 1) {
    const r = new Mesh(new TorusGeometry(0.1 + i * 0.002, 0.0065, 5, 28), m.graphite);
    r.rotation.x = Math.PI / 2;
    r.scale.set(1, 1.18, 1);
    r.castShadow = false;
    spine.add(r, V(0, 1.0 + i * 0.03, 0));
  }

  // --- Pelvis: belt plate, centre plate, hip sockets.
  pelvis.rbox(V(0, 0.945, 0), 0.285, 0.1, 0.19, 0.03, m.armor, [0, 0, 0], 1);
  pelvis.rbox(V(0, 0.89, 0), 0.26, 0.035, 0.17, 0.01, m.graphite, [0, 0, 0], 1);
  pelvis.rbox(V(0, 0.92, 0.098), 0.12, 0.07, 0.014, 0.006, m.armorShade, [0, 0, 0], 1);
  pelvis.rbox(V(0, 0.87, 0), 0.2, 0.07, 0.15, 0.03, m.dark, [0, 0, 0], 1);
  for (const s of [-1, 1]) {
    pelvis.ball(V(0.09 * s, 0.88, 0), 0.05, m.graphite, [1, 1, 1], 20);
    pelvis.axle(V(0.115 * s, 0.88, 0), 0.03, 0.02, m.steel, "x", 20);
  }
}
