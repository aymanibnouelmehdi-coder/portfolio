import {
  BufferGeometry,
  ExtrudeGeometry,
  PlaneGeometry,
  Shape,
  Path,
} from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Rounded rectangle centred on the origin, as a Shape (or a Path, for holes). */
function roundedRectPath<T extends Path>(
  target: T,
  w: number,
  h: number,
  r: number,
  oy = 0,
): T {
  const x = -w / 2;
  const y = -h / 2 + oy;
  const k = Math.min(r, w / 2, h / 2);
  target.moveTo(x + k, y);
  target.lineTo(x + w - k, y);
  target.quadraticCurveTo(x + w, y, x + w, y + k);
  target.lineTo(x + w, y + h - k);
  target.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
  target.lineTo(x + k, y + h);
  target.quadraticCurveTo(x, y + h, x, y + h - k);
  target.lineTo(x, y + k);
  target.quadraticCurveTo(x, y, x + k, y);
  return target;
}

export const roundedRect = (w: number, h: number, r: number) =>
  roundedRectPath(new Shape(), w, h, r);

/**
 * ExtrudeGeometry is flat-shaded face by face. Merging the vertices and
 * recomputing normals gives the smooth, continuous surface moulded plastic has.
 */
export function smooth(geometry: BufferGeometry): BufferGeometry {
  geometry.deleteAttribute("normal");
  geometry.deleteAttribute("uv");
  const merged = mergeVertices(geometry, 1e-4);
  merged.computeVertexNormals();
  geometry.dispose();
  return merged;
}

const BEVEL = (size: number, segments = 4) => ({
  bevelEnabled: true,
  bevelSize: size,
  bevelThickness: size,
  bevelSegments: segments,
});

/** Rounded-rectangle ring (outer shape with a hole), extruded towards +z. */
export function makeFrame(opts: {
  outerW: number;
  outerH: number;
  outerR: number;
  innerW: number;
  innerH: number;
  innerR: number;
  /** Moves the opening up, leaving a thicker chin below it. */
  innerOffsetY?: number;
  depth: number;
  bevel: number;
}) {
  const shape = roundedRect(opts.outerW, opts.outerH, opts.outerR);
  shape.holes.push(roundedRectPath(new Path(), opts.innerW, opts.innerH, opts.innerR, opts.innerOffsetY ?? 0));
  return smooth(
    new ExtrudeGeometry(shape, {
      depth: opts.depth,
      curveSegments: 14,
      steps: 1,
      ...BEVEL(opts.bevel),
    }),
  );
}

/**
 * Solid rounded-rectangle block that narrows towards the back, like the rear of
 * a CRT housing. The front face is at z = 0, the back at z = -depth.
 */
export function makeTaperedBlock(opts: {
  w: number;
  h: number;
  r: number;
  depth: number;
  backScale: number;
  bevel: number;
  /** Raises the back half's centre line, so the housing sags slightly towards the rear. */
  backLift?: number;
}) {
  const { w, h, r, depth, backScale, bevel, backLift = 0 } = opts;
  const raw = new ExtrudeGeometry(roundedRect(w, h, r), {
    depth,
    curveSegments: 12,
    steps: 16,
    ...BEVEL(bevel, 3),
  });
  const pos = raw.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const t = Math.min(1, Math.max(0, pos.getZ(i) / depth));
    // Eased: the shoulder stays full for a while, then rolls in.
    const e = t * t * (3 - 2 * t);
    const s = 1 + (backScale - 1) * e;
    pos.setX(i, pos.getX(i) * s);
    pos.setY(i, pos.getY(i) * s + backLift * e);
  }
  const geometry = smooth(raw);
  geometry.rotateY(Math.PI); // extrusion now runs towards -z
  return geometry;
}

/** Plain extruded rounded block towards -z, front face at z = 0. */
export function makeBlock(w: number, h: number, r: number, depth: number, bevel: number) {
  const geometry = smooth(
    new ExtrudeGeometry(roundedRect(w, h, r), {
      depth,
      curveSegments: 10,
      steps: 1,
      ...BEVEL(bevel, 3),
    }),
  );
  geometry.rotateY(Math.PI);
  return geometry;
}

/**
 * CRT face: a plane bulged towards the viewer. UVs stay planar, so the screen
 * texture is simply stretched over the dome.
 */
export function makeScreenGlass(w: number, h: number, bulge: number, segX = 24, segY = 18) {
  const geometry = new PlaneGeometry(w, h, segX, segY);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const nx = (2 * pos.getX(i)) / w;
    const ny = (2 * pos.getY(i)) / h;
    pos.setZ(i, bulge * (1 - 0.5 * (nx * nx + ny * ny)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Keyboard body: a wedge, low at the front, higher at the back, extruded along x. */
export function makeWedge(opts: {
  width: number;
  depth: number;
  frontH: number;
  backH: number;
  bevel: number;
}) {
  const { width, depth, frontH, backH, bevel } = opts;
  // Shape x runs front -> back, shape y is height.
  const shape = new Shape();
  const k = 0.012;
  shape.moveTo(k, 0);
  shape.lineTo(depth - k, 0);
  shape.quadraticCurveTo(depth, 0, depth, k);
  shape.lineTo(depth, backH - k);
  shape.quadraticCurveTo(depth, backH, depth - k, backH - 0.002);
  shape.lineTo(k, frontH + 0.002);
  shape.quadraticCurveTo(0, frontH, 0, frontH - k);
  shape.lineTo(0, k);
  shape.quadraticCurveTo(0, 0, k, 0);
  const geometry = smooth(
    new ExtrudeGeometry(shape, {
      depth: width,
      curveSegments: 8,
      steps: 1,
      ...BEVEL(bevel, 3),
    }),
  );
  // shape x -> world -z (back is further from the viewer), extrusion -> world x.
  geometry.rotateY(Math.PI / 2);
  geometry.translate(-width / 2, 0, 0);
  return geometry;
}
