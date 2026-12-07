import { Joint, V, profile } from "./joint";
import type { RobotMaterials } from "./materials";

export interface HandRig {
  /** Four fingers, index to little, each with knuckle, middle and tip joints. */
  fingers: Joint[][];
  /** Thumb: base, middle and tip joints. */
  thumb: Joint[];
}

/** Hand: cuff, palm plates, four three-phalanx fingers with pinned joints, and a three-part thumb. */
function buildHand(hand: Joint, s: number, m: RobotMaterials): HandRig {
  const w = hand.world;
  const P = (x: number, y: number, z: number) => w.clone().add(V(x * s, y, z));

  // Cuff and palm.
  hand.shell(P(0, 0.012, 0), P(0, -0.014, 0), () => 0.031, m.armor, 1, 28);
  hand.axle(P(0, -0.002, 0), 0.026, 0.02, m.graphite, "y", 24);
  hand.rbox(P(0, -0.053, 0), 0.068, 0.07, 0.026, 0.01, m.dark, [0, 0, 0], 1);
  hand.rbox(P(0, -0.055, 0.0125), 0.062, 0.062, 0.012, 0.006, m.armor, [0, 0, 0], 1); // palm plate
  hand.rbox(P(0, -0.048, -0.0145), 0.064, 0.056, 0.012, 0.005, m.armor, [0, 0, 0], 1); // back of hand
  hand.rbox(P(0, -0.044, -0.0215), 0.04, 0.03, 0.006, 0.003, m.armorShade, [0, 0, 0], 1);
  hand.rbox(P(0.024, -0.075, 0.016), 0.02, 0.026, 0.01, 0.004, m.graphite, [0, 0, 0], 1); // heel pad

  // Fingers: index to little finger. Longer in the middle, curled a little more towards the edge.
  // Each phalanx hangs off its own joint (knuckle, middle, tip), so the hand can open and close.
  const fingers: Joint[][] = [];
  const lengths = [0.04, 0.046, 0.043, 0.035];
  const xs = [-0.0255, -0.0085, 0.0085, 0.0255];
  xs.forEach((x, i) => {
    let y = -0.087;
    let z = 0.002;
    let angle = 0.1 + i * 0.03;
    const chain: Joint[] = [];
    let parent = hand;
    [0.5, 0.34, 0.28].forEach((share, k) => {
      const joint = new Joint(`${hand.name}-f${i}-${k}`, P(x, y, z), parent);
      chain.push(joint);
      const length = lengths[i] * share * 1.5;
      const r = 0.0078 - k * 0.0007;
      const ny = y - Math.cos(angle) * length;
      const nz = z + Math.sin(angle) * length;
      const a = P(x, y, z);
      const b = P(x, ny, nz);
      if (k === 0) joint.axle(a, 0.0074, 0.016, m.graphite, "x", 8); // knuckle pin
      joint.capsule(a, b, r, k === 0 ? m.armorShade : m.armor, 8);
      if (k === 2) joint.ball(b.clone().add(V(0, -0.0015, 0.0005)), r * 0.95, m.rubber, [1, 0.85, 1], 8); // fingertip pad
      y = ny;
      z = nz;
      angle += 0.42 + k * 0.06;
      parent = joint;
    });
    // Pins at the two inner joints belong to the joint they articulate.
    chain[1].axle(chain[1].world, 0.0073, 0.0145, m.graphite, "x", 8);
    chain[2].axle(chain[2].world, 0.0066, 0.013, m.graphite, "x", 8);
    fingers.push(chain);
  });

  // Thumb: metacarpal on a ball joint, then two phalanges.
  let a = P(0.036, -0.052, 0.004);
  const thumb: Joint[] = [];
  const t0 = new Joint(`${hand.name}-t0`, a, hand);
  t0.ball(a, 0.011, m.graphite, [1, 1, 1], 12);
  thumb.push(t0);
  let tparent = t0;
  const segments: [number, number, number, number][] = [
    [0.45, -0.55, 0.3, 0.026],
    [0.25, -0.7, 0.5, 0.026],
    [0.1, -0.8, 0.55, 0.022],
  ];
  segments.forEach(([dx, dy, dz, len], k) => {
    const dir = V(dx * s, dy, dz).normalize().multiplyScalar(len);
    const b = a.clone().add(dir);
    const owner = k === 0 ? t0 : tparent;
    owner.capsule(a, b, k === 0 ? 0.0085 : 0.0075 - k * 0.0003, k === 0 ? m.armorShade : m.armor, 8);
    if (k < 2) {
      const next = new Joint(`${hand.name}-t${k + 1}`, b, tparent);
      next.ball(b, 0.0078, m.graphite, [1, 1, 1], 8);
      thumb.push(next);
      tparent = next;
    } else {
      tparent.ball(b, 0.0066, m.rubber, [1, 0.85, 1], 8);
    }
    a = b;
  });
  return { fingers, thumb };
}

/** One arm: shoulder cap, upper arm, elbow, forearm, wrist and hand. `s` is -1 or 1. */
export function buildArm(
  shoulder: Joint,
  elbow: Joint,
  wrist: Joint,
  hand: Joint,
  s: number,
  m: RobotMaterials,
): HandRig {
  const sh = shoulder.world;
  const el = elbow.world;
  const wr = wrist.world;

  // Shoulder: graphite ball, white cap, dark gasket under it.
  shoulder.ball(sh, 0.042, m.graphite, [1, 1, 1], 22);
  shoulder.ball(V(sh.x + 0.012 * s, sh.y + 0.022, sh.z), 0.056, m.armor, [1.02, 0.78, 1.02], 26);
  shoulder.axle(V(sh.x, sh.y - 0.008, sh.z), 0.048, 0.008, m.dark, "y", 28);

  // Upper arm: graphite core under a tapered white shell and an outer plate.
  const top = sh.clone().add(V(0, -0.03, 0));
  shoulder.seg(top, el, 0.032, 0.028, m.graphite, 20);
  shoulder.shell(top, el.clone().add(V(0, 0.03, 0)), profile([[0, 0.039], [0.25, 0.046], [0.7, 0.04], [1, 0.034]]), m.armor, 12, 28);
  shoulder.panel(top.clone().add(V(0, -0.04, 0)), el.clone().add(V(0, 0.06, 0)), 0.049, 0.039, V(s, 0, 0), 1.2, m.armorShade, 18);

  // Elbow: hinge pin with steel caps, back guard.
  elbow.axle(el, 0.034, 0.082, m.graphite, "x", 28);
  for (const side of [-1, 1]) elbow.axle(V(el.x + side * 0.043, el.y, el.z), 0.021, 0.006, m.steel, "x", 24);
  elbow.rbox(V(el.x, el.y, el.z - 0.034), 0.05, 0.06, 0.02, 0.01, m.armor, [0.2, 0, 0], 1);

  // Forearm: shell and a dark dorsal strip.
  const fTop = el.clone().add(V(0, -0.02, 0));
  const fEnd = wr.clone().add(V(0, 0.025, 0));
  elbow.seg(fTop, wr, 0.026, 0.02, m.graphite, 18);
  elbow.shell(fTop, fEnd, profile([[0, 0.035], [0.3, 0.039], [0.75, 0.03], [1, 0.026]]), m.armor, 12, 28);
  elbow.panel(fTop, fEnd, 0.04, 0.027, V(0, 0, -1), 0.7, m.dark, 14);

  // Wrist: steel ring on a graphite ball.
  wrist.ball(wr, 0.026, m.graphite, [1, 1, 1], 18);
  wrist.axle(V(wr.x, wr.y + 0.012, wr.z), 0.03, 0.01, m.steel, "y", 24);

  return buildHand(hand, s, m);
}
