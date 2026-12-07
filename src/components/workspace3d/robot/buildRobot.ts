import { Group } from "three";
import type { MeshBasicMaterial } from "three";
import { disposeObject } from "../resources";
import { buildArm } from "./arm";
import type { HandRig } from "./arm";
import { buildHead } from "./head";
import { buildLeg } from "./leg";
import { makeRobotMaterials } from "./materials";
import { buildTorso } from "./torso";
import { Joint, V } from "./joint";

/**
 * The skeleton, as named pivots. Each `Joint.group` can be rotated around its
 * joint centre; `motion.ts` animates them. Use, from the 2D scene's
 * interactions: `head` and `neck` for cursor tracking, nods and looking at the
 * screen, `chest` and `spine` for breathing and the rest posture, `pelvis` for a
 * slight weight shift, the shoulders and elbows for curiosity.
 */
export interface RobotRig {
  pelvis: Joint;
  spine: Joint;
  chest: Joint;
  neck: Joint;
  head: Joint;
  shoulderL: Joint;
  shoulderR: Joint;
  elbowL: Joint;
  elbowR: Joint;
  wristL: Joint;
  wristR: Joint;
  handL: Joint;
  handR: Joint;
  handRigL: HandRig;
  handRigR: HandRig;
  hipL: Joint;
  hipR: Joint;
  kneeL: Joint;
  kneeR: Joint;
  ankleL: Joint;
  ankleR: Joint;
}

export interface BuiltRobot {
  root: Group;
  rig: RobotRig;
  /** The additive halo of the neck ring, whose opacity the animation drives. */
  glow: MeshBasicMaterial;
  dispose: () => void;
}

export function buildRobot(): BuiltRobot {
  const m = makeRobotMaterials();
  const root = new Group();
  root.name = "robot";

  // Skeleton. Positions are in metres, feet on the floor, the robot is 1.8 m tall.
  const pelvis = new Joint("pelvis", V(0, 0.93, 0));
  const spine = new Joint("spine", V(0, 1.02, 0), pelvis);
  const chest = new Joint("chest", V(0, 1.2, 0), spine);
  const neck = new Joint("neck", V(0, 1.46, 0), chest);
  const head = new Joint("head", V(0, 1.57, 0.005), neck);
  root.add(pelvis.group);

  buildTorso(chest, spine, pelvis, m);
  buildHead(head, neck, m);

  const sides = [-1, 1] as const;
  const arms = sides.map((s) => {
    const shoulder = new Joint(`shoulder${s < 0 ? "L" : "R"}`, V(0.205 * s, 1.4, 0), chest);
    const elbow = new Joint(`elbow${s < 0 ? "L" : "R"}`, V(0.275 * s, 1.12, -0.01), shoulder);
    const wrist = new Joint(`wrist${s < 0 ? "L" : "R"}`, V(0.31 * s, 0.88, 0.03), elbow);
    const hand = new Joint(`hand${s < 0 ? "L" : "R"}`, V(0.31 * s, 0.88, 0.03), wrist);
    const handRig = buildArm(shoulder, elbow, wrist, hand, s, m);
    return { shoulder, elbow, wrist, hand, handRig };
  });

  const legs = sides.map((s) => {
    const hip = new Joint(`hip${s < 0 ? "L" : "R"}`, V(0.09 * s, 0.88, 0), pelvis);
    const knee = new Joint(`knee${s < 0 ? "L" : "R"}`, V(0.095 * s, 0.47, 0.015), hip);
    const ankle = new Joint(`ankle${s < 0 ? "L" : "R"}`, V(0.095 * s, 0.09, 0), knee);
    buildLeg(hip, knee, ankle, s, m);
    return { hip, knee, ankle };
  });

  const rig: RobotRig = {
    pelvis,
    spine,
    chest,
    neck,
    head,
    shoulderL: arms[0].shoulder,
    shoulderR: arms[1].shoulder,
    elbowL: arms[0].elbow,
    elbowR: arms[1].elbow,
    wristL: arms[0].wrist,
    wristR: arms[1].wrist,
    handL: arms[0].hand,
    handR: arms[1].hand,
    handRigL: arms[0].handRig,
    handRigR: arms[1].handRig,
    hipL: legs[0].hip,
    hipR: legs[1].hip,
    kneeL: legs[0].knee,
    kneeR: legs[1].knee,
    ankleL: legs[0].ankle,
    ankleR: legs[1].ankle,
  };

  return {
    root,
    rig,
    glow: m.glow,
    dispose: () => {
      disposeObject(root);
      Object.values(m).forEach((material) => material.dispose());
    },
  };
}
