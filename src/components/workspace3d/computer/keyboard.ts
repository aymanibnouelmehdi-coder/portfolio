import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  SphereGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from "three";
import type { BufferGeometry, Material } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeWedge } from "./geometry";
import type { Mats } from "./materials";

const KB = { width: 0.6, depth: 0.21, frontH: 0.05, backH: 0.1, zFront: 0.3 };
const PITCH = 0.0195;
const KEY = { w: 0.0165, h: 0.0095, d: 0.0165 };
const ROWS = 5;

interface KeyDef {
  label: string;
  units: number;
  dark?: boolean;
}

const k = (label: string, units = 1, dark = false): KeyDef => ({ label, units, dark });
const chars = (text: string) => [...text].map((c) => k(c));

/** Four blocks, five rows each: function keys, the typing block, numeric pad, cursor pad. */
const BLOCKS: KeyDef[][][] = [
  [
    [k("F1", 1, true), k("F2", 1, true), k("F3", 1, true)],
    [k("F4", 1, true), k("F5", 1, true), k("F6", 1, true)],
    [k("F7", 1, true), k("F8", 1, true), k("F9", 1, true)],
    [k("F10", 1, true), k("F11", 1, true), k("F12", 1, true)],
    [k("SETUP", 3, true)],
  ],
  [
    [...chars("1234567890-="), k("BKSP", 2, true)],
    [k("TAB", 1.5, true), ...chars("QWERTYUIOP"), k("[", 1), k("RET", 1.5, true)],
    [k("CTRL", 1.75, true), ...chars("ASDFGHJKL;'"), k("RET", 1.25, true)],
    [k("SHIFT", 2.25, true), ...chars("ZXCVBNM,./"), k("SHIFT", 1.75, true)],
    [k("CAPS", 1.5, true), k("ALT", 1.5, true), k("", 8), k("ALT", 1.5, true), k("MENU", 1.5, true)],
  ],
  [
    [k("7", 1, true), k("8", 1, true), k("9", 1, true)],
    [k("4", 1, true), k("5", 1, true), k("6", 1, true)],
    [k("1", 1, true), k("2", 1, true), k("3", 1, true)],
    [k("0", 1, true), k(".", 1, true), k("-", 1, true)],
    [k("ENTER", 3, true)],
  ],
  [
    [k("ESC", 1, true), k("↑", 1, true), k("DEL", 1, true)],
    [k("←", 1, true), k("↓", 1, true), k("→", 1, true)],
    [k("HOME", 1, true), k("END", 1, true), k("INS", 1, true)],
    [k("PGUP", 1, true), k("PGDN", 1, true), k("BRK", 1, true)],
    [k("CLEAR", 3, true)],
  ],
];
const BLOCK_GAPS = [0.012, 0.012, 0.008];

interface PlacedKey extends KeyDef {
  x: number;
  z: number;
}

function layout() {
  const widths = BLOCKS.map((rows) =>
    Math.max(...rows.map((row) => row.reduce((sum, key) => sum + key.units, 0))),
  );
  const total =
    widths.reduce((sum, w) => sum + w * PITCH, 0) + BLOCK_GAPS.reduce((sum, g) => sum + g, 0);
  const rowZ = (r: number) => (r - 2) * PITCH;
  const keys: PlacedKey[] = [];
  const plates: { x: number; w: number }[] = [];
  let cursor = -total / 2;
  BLOCKS.forEach((rows, b) => {
    rows.forEach((row, r) => {
      let u = 0;
      for (const key of row) {
        keys.push({ ...key, x: cursor + (u + key.units / 2) * PITCH, z: rowZ(r) });
        u += key.units;
      }
    });
    plates.push({ x: cursor + (widths[b] * PITCH) / 2, w: widths[b] * PITCH + 0.006 });
    cursor += widths[b] * PITCH + (BLOCK_GAPS[b] ?? 0);
  });
  return { keys, plates, total };
}

/** One printed layer for all legends: a single transparent plane over the keys. */
function makeLegends(keys: PlacedKey[], total: number, fontFamily: string) {
  const deckW = total + 0.02;
  const deckD = ROWS * PITCH + 0.01;
  const ppm = 2400; // pixels per metre
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(deckW * ppm);
  canvas.height = Math.round(deckD * ppm);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const key of keys) {
      if (!key.label) continue;
      const cx = (key.x + deckW / 2) * ppm;
      const cy = (key.z + deckD / 2) * ppm;
      const size = key.label.length > 3 ? 0.0052 : key.label.length > 1 ? 0.0065 : 0.0084;
      ctx.font = `500 ${size * ppm}px ${fontFamily}`;
      ctx.fillStyle = key.dark ? "#d6d3c4" : "#1b1c1f";
      ctx.fillText(key.label, cx, cy + size * ppm * 0.04);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  const material = new MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: DoubleSide,
  });
  const plane = new Mesh(new PlaneGeometry(deckW, deckD), material);
  plane.rotation.x = -Math.PI / 2;
  plane.renderOrder = 1;
  return plane;
}

/**
 * A sculpted keycap: tapered walls, softly rounded, with a shallow dish in the
 * top. A 3x3 grid on the top face is enough to carry the dish and the chamfer.
 */
function makeKeycap(): BufferGeometry {
  let geometry: BufferGeometry = new BoxGeometry(KEY.w, KEY.h, KEY.d, 3, 1, 3);
  geometry.deleteAttribute("normal");
  geometry.deleteAttribute("uv");
  geometry = mergeVertices(geometry, 1e-6);
  const pos = geometry.attributes.position;
  const hw = KEY.w / 2;
  const hd = KEY.d / 2;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (y + KEY.h / 2) / KEY.h;
    let s = 1 - 0.2 * t;
    const outer = Math.abs(x) > hw * 0.9 || Math.abs(z) > hd * 0.9;
    // Chamfer: the outer ring of the top face is pulled in and down.
    if (t > 0.99 && outer) s *= 0.9;
    pos.setX(i, x * s);
    pos.setZ(i, z * s);
    // Dish: the four inner points of the top face sit lower.
    if (t > 0.99 && !outer) pos.setY(i, y - 0.0011);
    else if (t > 0.99) pos.setY(i, y - 0.0003);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function mesh(geometry: BufferGeometry, material: Material, shadow = true) {
  const m = new Mesh(geometry, material);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

export function buildKeyboard(m: Mats, fontFamily: string) {
  const g = new Group();
  const body = mesh(
    makeWedge({ width: KB.width, depth: KB.depth, frontH: KB.frontH, backH: KB.backH, bevel: 0.006 }),
    m.cream,
  );
  body.position.set(0, 0, KB.zFront);
  g.add(body);

  // Keys sit on the sloped top surface.
  const uMid = 0.115;
  const slope = Math.atan2(KB.backH - KB.frontH, KB.depth);
  const surfaceY = KB.frontH + ((KB.backH - KB.frontH) * uMid) / KB.depth + 0.003;
  const deck = new Group();
  deck.position.set(0, surfaceY, KB.zFront - uMid);
  deck.rotation.x = slope;
  g.add(deck);

  const { keys, plates, total } = layout();
  const keyGeo = makeKeycap();
  const place = (list: PlacedKey[], material: Material) => {
    const inst = new InstancedMesh(keyGeo, material, list.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const mat = new Matrix4();
    const rot = new Quaternion();
    list.forEach((key, i) => {
      const w = (key.units * PITCH - 0.003) / KEY.w;
      mat.compose(new Vector3(key.x, KEY.h / 2 + 0.0004, key.z), rot, new Vector3(w, 1, 1));
      inst.setMatrixAt(i, mat);
    });
    inst.instanceMatrix.needsUpdate = true;
    deck.add(inst);
  };
  place(keys.filter((key) => !key.dark), m.keyGrey);
  place(keys.filter((key) => key.dark), m.keyDark);

  // Dark wells under each block, so the keys read as sitting in a recess.
  const depth = ROWS * PITCH + 0.006;
  for (const p of plates) {
    const plate = mesh(new BoxGeometry(p.w, 0.003, depth), m.rubber, false);
    plate.position.set(p.x, 0.0006, 0);
    deck.add(plate);
  }

  const legends = makeLegends(keys, total, fontFamily);
  legends.position.y = KEY.h + 0.0012;
  deck.add(legends);

  // Status LEDs (num, caps, scroll) above the cursor pad, and screws on the front lip.
  const ledGeo = new SphereGeometry(0.0021, 10, 6);
  [-0.012, 0, 0.012].forEach((dx, i) => {
    const led = new Mesh(ledGeo, i === 0 ? m.led : m.ledDim);
    led.position.set(total / 2 - 0.036 + dx, KEY.h * 0.2, -3 * PITCH + 0.002);
    deck.add(led);
  });
  const front = [-0.27, 0.27].map((x) => {
    const s = mesh(new CylinderGeometry(0.0042, 0.0042, 0.0022, 16), m.steel, false);
    s.rotation.x = Math.PI / 2;
    s.position.set(x, 0.026, KB.zFront + 0.0002);
    return s;
  });
  g.add(...front);
  const trimLine = mesh(new BoxGeometry(KB.width - 0.04, 0.0014, 0.0014), m.brass, false);
  trimLine.position.set(0, 0.043, KB.zFront + 0.0015);
  g.add(trimLine);

  // Cable from the back of the keyboard to the pedestal.
  const cable = new TubeGeometry(
    new CatmullRomCurve3([
      new Vector3(0.12, 0.062, KB.zFront - KB.depth - 0.004),
      new Vector3(0.125, 0.04, KB.zFront - KB.depth - 0.03),
      new Vector3(0.14, 0.03, 0.05),
      new Vector3(0.14, 0.03, 0.036),
    ]),
    24,
    0.0035,
    8,
    false,
  );
  g.add(mesh(cable, m.rubber, false));
  return g;
}
