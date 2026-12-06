import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import type { BufferGeometry, Material } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { disposeObject } from "../resources";
import {
  makeBlock,
  makeFrame,
  makeScreenGlass,
  makeTaperedBlock,
} from "./geometry";
import { buildKeyboard } from "./keyboard";
import { makeMaterials } from "./materials";
import type { Mats } from "./materials";
import { ScreenPainter } from "./screenPainter";

/**
 * Units are metres, computer-local: x across, y up from the floor, +z towards the
 * viewer. About 0.60 m wide, 0.71 m tall: the proportions of a late-70s terminal.
 * The scene scales it up for the hero (see COMPUTER_SCALE in Workspace3D).
 */
const RIM_FRONT = 0.1; // z of the cream rim's front face
const MONITOR_Y = 0.235; // underside of the monitor head
const RIM_H = 0.47;
const SCREEN_CY = MONITOR_Y + RIM_H / 2 + 0.02; // opening is shifted up: thicker chin below


function mesh(geometry: BufferGeometry, material: Material, shadow = true) {
  const m = new Mesh(geometry, material);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

/** y of the housing's top surface at depth z (mirrors makeTaperedBlock's easing). */
function housingTop(z: number, front: number, depth: number, h: number, back: number, lift: number) {
  const t = Math.min(1, Math.max(0, (front - z) / depth));
  const e = t * t * (3 - 2 * t);
  return (h / 2) * (1 + (back - 1) * e) + lift * e;
}

function buildMonitor(m: Mats, screenMaterial: Material) {
  const g = new Group();
  const cy = MONITOR_Y + RIM_H / 2;

  // Cream front rim with a thick chin.
  const rimDepth = 0.035;
  const rimBevel = 0.011;
  const rim = mesh(
    makeFrame({
      outerW: 0.56,
      outerH: RIM_H,
      outerR: 0.08,
      innerW: 0.48,
      innerH: 0.375,
      innerR: 0.05,
      innerOffsetY: 0.02,
      depth: rimDepth,
      bevel: rimBevel,
    }),
    m.cream,
  );
  rim.position.set(0, cy, RIM_FRONT - rimDepth - rimBevel);
  g.add(rim);

  // Dark inner bezel, recessed.
  const bezelDepth = 0.02;
  const bezelBevel = 0.006;
  const bezel = mesh(
    makeFrame({
      outerW: 0.49,
      outerH: 0.385,
      outerR: 0.054,
      innerW: 0.4,
      innerH: 0.31,
      innerR: 0.046,
      depth: bezelDepth,
      bevel: bezelBevel,
    }),
    m.bezel,
    false,
  );
  bezel.position.set(0, SCREEN_CY, RIM_FRONT - 0.028 - bezelDepth - bezelBevel);
  g.add(bezel);

  // The tube: a bulged plane carrying the live texture, and a reflective skin on top.
  const glass = mesh(makeScreenGlass(0.42, 0.315, 0.04), screenMaterial, false);
  glass.position.set(0, SCREEN_CY, 0.025);
  glass.receiveShadow = false;
  g.add(glass);
  const skin = mesh(makeScreenGlass(0.42, 0.315, 0.04), m.glassReflect, false);
  skin.position.set(0, SCREEN_CY, 0.0275);
  skin.receiveShadow = false;
  skin.renderOrder = 2;
  g.add(skin);

  // Rear housing, rolling in towards the back.
  const hw = 0.5;
  const hh = 0.405;
  const hd = 0.3;
  const back = 0.58;
  const lift = -0.012;
  // Starts behind the glass, so the screen is never covered; a hollow shroud joins it to the rim.
  const front = -0.01;
  const housing = mesh(
    makeTaperedBlock({ w: hw, h: hh, r: 0.07, depth: hd, backScale: back, bevel: 0.012, backLift: lift }),
    m.cream,
  );
  housing.position.set(0, cy, front);
  g.add(housing);
  const shroud = mesh(
    makeFrame({
      outerW: hw,
      outerH: hh,
      outerR: 0.07,
      innerW: 0.45,
      innerH: 0.36,
      innerR: 0.05,
      depth: 0.046,
      bevel: 0.005,
    }),
    m.cream,
  );
  shroud.position.set(0, cy, 0.0005);
  g.add(shroud);

  // Ventilation slits on top.
  const slitGeo = new BoxGeometry(0.2, 0.0035, 0.0065);
  const slits = new InstancedMesh(slitGeo, m.rubber, 9);
  const tmp = new Matrix4();
  const q = new Quaternion();
  const s1 = new Vector3(1, 1, 1);
  for (let i = 0; i < 9; i += 1) {
    const z = front - 0.05 - i * 0.0135;
    const top = cy + housingTop(z, front, hd, hh, back, lift);
    const dz = 0.004;
    const slope = Math.atan2(
      housingTop(z - dz, front, hd, hh, back, lift) - housingTop(z + dz, front, hd, hh, back, lift),
      2 * dz,
    );
    q.setFromAxisAngle(new Vector3(1, 0, 0), slope);
    tmp.compose(new Vector3(0, top - 0.0008, z), q, s1);
    slits.setMatrixAt(i, tmp);
  }
  g.add(slits);

  // Side latches, small and flush.
  for (const side of [-1, 1]) {
    const latch = mesh(new RoundedBoxGeometry(0.006, 0.05, 0.03, 2, 0.002), m.creamShade, false);
    latch.position.set(side * (hw / 2 + 0.0005), cy - 0.06, front - 0.03);
    g.add(latch);
  }

  // Power: a discreet brass ring and button in the chin, with a small LED.
  const powerY = MONITOR_Y + 0.034;
  const ring = mesh(new CylinderGeometry(0.0125, 0.0125, 0.006, 32), m.brass, false);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.205, powerY, RIM_FRONT + 0.0005);
  g.add(ring);
  const button = mesh(new CylinderGeometry(0.0085, 0.0085, 0.008, 32), m.rubber, false);
  button.rotation.x = Math.PI / 2;
  button.position.set(0.205, powerY, RIM_FRONT + 0.0025);
  g.add(button);
  const led = new Mesh(new SphereGeometry(0.0022, 12, 8), m.led);
  led.position.set(0.17, powerY, RIM_FRONT + 0.001);
  g.add(led);

  return g;
}

function buildBase(m: Mats) {
  const g = new Group();

  // Pedestal under the monitor, with a swivel collar.
  const pedFront = 0.04;
  const ped = mesh(makeBlock(0.4, 0.2, 0.035, 0.27, 0.008), m.creamShade);
  ped.position.set(0, 0.1, pedFront);
  g.add(ped);

  const collar = mesh(makeBlock(0.34, 0.016, 0.006, 0.23, 0.003), m.trim, false);
  collar.position.set(0, MONITOR_Y - 0.01, pedFront + 0.01);
  g.add(collar);

  // Dark kick plate, floppy-style slots, a knob and a small speaker grille.
  const kick = mesh(new BoxGeometry(0.36, 0.016, 0.004), m.rubber, false);
  kick.position.set(0, 0.03, pedFront + 0.0085);
  g.add(kick);
  for (const [i, y] of [0.145, 0.128].entries()) {
    const slot = mesh(new BoxGeometry(0.15 - i * 0.03, 0.0055, 0.003), m.rubber, false);
    slot.position.set(-0.075, y, pedFront + 0.0085);
    g.add(slot);
  }
  const knob = mesh(new CylinderGeometry(0.0125, 0.0125, 0.01, 32), m.trim, false);
  knob.rotation.x = Math.PI / 2;
  knob.position.set(0.14, 0.14, pedFront + 0.013);
  g.add(knob);
  const knobCap = mesh(new CylinderGeometry(0.009, 0.009, 0.004, 32), m.creamShade, false);
  knobCap.rotation.x = Math.PI / 2;
  knobCap.position.set(0.14, 0.14, pedFront + 0.019);
  g.add(knobCap);
  const grille = new InstancedMesh(new BoxGeometry(0.075, 0.0025, 0.003), m.rubber, 6);
  const tmp = new Matrix4();
  for (let i = 0; i < 6; i += 1) {
    tmp.makeTranslation(0.105, 0.085 - i * 0.0085, pedFront + 0.0085);
    grille.setMatrixAt(i, tmp);
  }
  g.add(grille);

  return g;
}

export interface BuiltComputer {
  root: Group;
  painter: ScreenPainter;
  dispose: () => void;
}

export function buildComputer(): BuiltComputer {
  const mats = makeMaterials();
  const painter = new ScreenPainter();
  const screenMaterial = new MeshBasicMaterial({ map: painter.texture, toneMapped: false });

  const root = new Group();
  root.name = "computer";
  root.add(buildBase(mats), buildMonitor(mats, screenMaterial), buildKeyboard(mats, painter.fontFamily));

  return {
    root,
    painter,
    dispose: () => {
      disposeObject(root);
      screenMaterial.dispose();
      Object.values(mats).forEach((material) => material.dispose());
      painter.dispose();
    },
  };
}
