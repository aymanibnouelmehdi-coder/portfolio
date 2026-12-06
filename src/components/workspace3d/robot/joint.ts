import {
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import type { BufferGeometry, Material, Object3D } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
const UP = V(0, 1, 0);

/**
 * A pivot of the robot's skeleton. Everything is modelled in robot-world metres
 * (feet on the floor, +z facing); `add` and the helpers convert to the joint's
 * local space, so a later animation only has to rotate `group` around the joint.
 */
export class Joint {
  readonly group = new Group();
  readonly name: string;
  readonly world: Vector3;

  constructor(name: string, world: Vector3, parent?: Joint) {
    this.name = name;
    this.world = world;
    this.group.name = name;
    this.group.position.copy(world).sub(parent ? parent.world : V(0, 0, 0));
    parent?.group.add(this.group);
  }

  add<T extends Object3D>(object: T, at: Vector3 = this.world): T {
    object.position.copy(at).sub(this.world);
    this.group.add(object);
    return object;
  }

  mesh(geometry: BufferGeometry, material: Material, at: Vector3, shadow = true) {
    const m = new Mesh(geometry, material);
    m.castShadow = shadow;
    m.receiveShadow = true;
    return this.add(m, at);
  }

  ball(at: Vector3, r: number, material: Material, scale: [number, number, number] = [1, 1, 1], detail = 16) {
    const d = Math.min(detail, 18);
    const m = this.mesh(new SphereGeometry(r, d, Math.round(d * 0.7)), material, at);
    m.scale.set(...scale);
    return m;
  }

  rbox(
    at: Vector3,
    w: number,
    h: number,
    d: number,
    radius: number,
    material: Material,
    rotation: [number, number, number] = [0, 0, 0],
    segments = 1,
  ) {
    const m = this.mesh(new RoundedBoxGeometry(w, h, d, segments, radius), material, at);
    m.rotation.set(...rotation);
    return m;
  }

  /** Cylinder whose axis is x (a hinge pin) or z, centred on `at`. */
  axle(at: Vector3, radius: number, length: number, material: Material, axis: "x" | "y" | "z" = "x", radial = 18) {
    const m = this.mesh(new CylinderGeometry(radius, radius, length, Math.min(radial, 18)), material, at);
    if (axis === "x") m.rotation.z = Math.PI / 2;
    else if (axis === "z") m.rotation.x = Math.PI / 2;
    return m;
  }

  /** Straight tapered tube between two world points. */
  seg(a: Vector3, b: Vector3, rA: number, rB: number, material: Material, radial = 16) {
    const d = b.clone().sub(a);
    const m = this.mesh(
      new CylinderGeometry(rB, rA, d.length(), Math.min(radial, 16), 1),
      material,
      a.clone().add(b).multiplyScalar(0.5),
    );
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  /** Smooth tapered shell between two points; `radius(t)` gives the profile, t from a to b. */
  shell(a: Vector3, b: Vector3, radius: (t: number) => number, material: Material, steps = 10, radial = 24) {
    const d = b.clone().sub(a);
    const length = d.length();
    const pts: Vector2[] = [];
    const n = Math.min(steps, 9);
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      pts.push(new Vector2(radius(t), -length / 2 + t * length));
    }
    const m = this.mesh(new LatheGeometry(pts, Math.min(radial, 22)), material, a.clone().add(b).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  /** Rounded finger or cable segment: a capsule between two points. */
  capsule(a: Vector3, b: Vector3, r: number, material: Material, radial = 10) {
    const d = b.clone().sub(a);
    const m = this.mesh(
      new CapsuleGeometry(r, Math.max(0.0001, d.length() - 2 * r), 2, Math.min(radial, 8)),
      material,
      a.clone().add(b).multiplyScalar(0.5),
    );
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  /** Curved armour plate: part of a tapered tube, seen from outside and inside. */
  panel(
    a: Vector3,
    b: Vector3,
    rA: number,
    rB: number,
    facing: Vector3,
    arc: number,
    material: Material,
    radial = 14,
  ) {
    const d = b.clone().sub(a);
    const geometry = new CylinderGeometry(rB, rA, d.length(), Math.min(radial, 14), 1, true, -arc / 2, arc);
    const m = this.mesh(geometry, material, a.clone().add(b).multiplyScalar(0.5));
    // Align the cylinder's axis with a->b, then turn the arc towards `facing`.
    const axis = new Quaternion().setFromUnitVectors(UP, d.clone().normalize());
    const front = V(0, 0, 1).applyQuaternion(axis);
    const wanted = facing.clone().sub(d.clone().normalize().multiplyScalar(facing.dot(d.clone().normalize()))).normalize();
    const twist = new Quaternion().setFromUnitVectors(front, wanted);
    m.quaternion.copy(twist.multiply(axis));
    return m;
  }
}

/** Piecewise-linear radius profile along t in 0..1, from [t, radius] pairs. */
export function profile(points: [number, number][]) {
  return (t: number) => {
    for (let i = 1; i < points.length; i += 1) {
      if (t <= points[i][0]) {
        const [t0, r0] = points[i - 1];
        const [t1, r1] = points[i];
        const u = (t - t0) / (t1 - t0 || 1);
        // Smoothstep keeps the silhouette soft between the control radii.
        return r0 + (r1 - r0) * (u * u * (3 - 2 * u));
      }
    }
    return points[points.length - 1][1];
  };
}
