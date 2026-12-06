import * as THREE from 'three';
import { enableShadows, makeGlossy, makePBR } from '../engine/materials';

export interface FingerJointHandles {
  proxPivot: THREE.Object3D;
  distPivot: THREE.Object3D;
  baseSpreadZ: number;
}

export interface HandRigHandles {
  side: -1 | 1;
  wristPivot: THREE.Object3D;
  fingers: FingerJointHandles[]; // [index, middle, ring, pinky]
  thumb: {
    proxPivot: THREE.Object3D;
    distPivot: THREE.Object3D;
  };
}

export type RigLegKind = 'digitigrade' | 'pillar' | 'bird' | 'reptile' | 'human' | 'dino_biped';

export interface RigHandles {
  body?: THREE.Object3D;
  head?: THREE.Object3D;
  neck?: THREE.Object3D;
  jaw?: THREE.Object3D;
  eyelids?: THREE.Object3D[];
  eyebrows?: THREE.Object3D[];
  tail?: THREE.Object3D;
  tailTip?: THREE.Object3D;
  trunk?: THREE.Object3D[];
  ears?: THREE.Object3D[];
  legs?: THREE.Object3D[]; // [FL, FR, BL, BR] or [L, R]
  knees?: THREE.Object3D[]; // matching lower-leg / stifle / carpus pivots
  ankles?: THREE.Object3D[]; // matching foot / hoof / paw pivots
  arms?: THREE.Object3D[]; // [L, R]
  elbows?: THREE.Object3D[]; // matching forearm pivots
  wrists?: THREE.Object3D[]; // matching wrist pivots
  hands?: HandRigHandles[]; // articulated 5-finger hands for humans & monkey
  wings?: THREE.Object3D[]; // [L, R]
  wingElbows?: THREE.Object3D[]; // [L, R] outer wing segment pivots
  wheels?: THREE.Object3D[];
  foliage?: THREE.Object3D[];
  waterMeshes?: THREE.Mesh[];
  flameMeshes?: THREE.Object3D[];
  segments?: THREE.Object3D[];
  cape?: THREE.Object3D;
  spinMeshes?: { mesh: THREE.Object3D; speed: number; axis?: 'x' | 'y' | 'z' }[];
  orbiters?: { pivot: THREE.Object3D; speed: number }[];
  legKind?: RigLegKind;
  restY?: number;
}

export function attachRig(root: THREE.Group, rig: RigHandles) {
  root.userData.rig = rig;
  enableShadows(root, true, true);
  if (!root.userData.skipGroundSnap) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    if (Number.isFinite(box.min.y) && Math.abs(box.min.y) > 0.001) {
      root.children.forEach((c) => {
        c.position.y -= box.min.y;
      });
    }
  }
  if (rig.body) {
    rig.body.userData.baseY = rig.body.position.y;
  }
  rig.restY = root.position.y;
}

export function createDetailedEye(
  radius = 0.055,
  irisColor = 0x2d1e12,
): THREE.Group {
  const eye = new THREE.Group();
  const sclera = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 14),
    makePBR({ color: 0xfefefe, roughness: 0.14, metalness: 0 }),
  );
  sclera.userData.lockMaterial = true;
  eye.add(sclera);

  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.64, 14, 12),
    makePBR({ color: irisColor, roughness: 0.22, metalness: 0.05 }),
  );
  iris.position.z = radius * 0.54;
  iris.userData.lockMaterial = true;
  eye.add(iris);

  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.36, 10, 10),
    makeGlossy(0x111111, 0.06, 0.05),
  );
  pupil.position.z = radius * 0.74;
  pupil.userData.lockMaterial = true;
  eye.add(pupil);

  const catchlight = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  catchlight.position.set(radius * 0.22, radius * 0.24, radius * 0.94);
  catchlight.userData.lockMaterial = true;
  eye.add(catchlight);

  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.06, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
    makePBR({ color: 0x3b2f2a, roughness: 0.7 }),
  );
  lid.rotation.x = -0.35;
  lid.userData.lockMaterial = true;
  eye.add(lid);

  return eye;
}

export function createEyePair(
  spreadX: number,
  y: number,
  z: number,
  radius = 0.055,
  irisColor = 0x2d1e12,
): THREE.Group {
  const pair = new THREE.Group();
  const left = createDetailedEye(radius, irisColor);
  left.position.set(-spreadX, y, z);
  left.rotation.y = -0.14;
  const right = createDetailedEye(radius, irisColor);
  right.position.set(spreadX, y, z);
  right.rotation.y = 0.14;
  pair.add(left, right);
  return pair;
}

export type FootStyle =
  | 'paw'
  | 'cloven_hoof'
  | 'solid_hoof'
  | 'elephant_foot'
  | 'talon'
  | 'webbed'
  | 'hand'
  | 'shoe';

export function createDetailedFoot(opts: {
  style: FootStyle;
  radius: number;
  color: string | number;
  accentColor?: string | number;
  side?: -1 | 1;
}): THREE.Group {
  const foot = new THREE.Group();
  const r = opts.radius;
  const side: -1 | 1 = opts.side ?? 1;
  const mainMat = makePBR({ color: opts.color, roughness: 0.72 });
  const nailMat = makeGlossy(opts.accentColor ?? '#26211d', 0.3, 0.08);

  // Flush ankle/wrist cap tucked inside cylinder radius so flexing foot/hand stays seamless without a bulge
  const ankleJoint = new THREE.Mesh(new THREE.SphereGeometry(r * 0.72, 10, 8), mainMat);
  foot.add(ankleJoint);

  if (opts.style === 'paw') {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(r * 1.18, 14, 12), mainMat);
    pad.scale.set(1.05, 0.58, 1.28);
    pad.position.set(0, -r * 0.12, r * 0.32);
    foot.add(pad);

    const toeAngles = [-0.42, -0.14, 0.14, 0.42];
    toeAngles.forEach((ang) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(r * 0.42, 10, 8), mainMat);
      toe.scale.set(0.85, 0.75, 1.35);
      toe.position.set(Math.sin(ang) * r * 0.92, -r * 0.22, r * 0.9 + Math.cos(ang) * r * 0.45);
      foot.add(toe);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(r * 0.15, r * 0.42, 8), nailMat);
      claw.rotation.x = Math.PI / 2 + 0.35;
      claw.position.set(
        Math.sin(ang) * r * 0.96,
        -r * 0.28,
        r * 1.16 + Math.cos(ang) * r * 0.5,
      );
      foot.add(claw);
    });
  } else if (opts.style === 'cloven_hoof') {
    const fetlock = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 12, 10), mainMat);
    fetlock.position.set(0, r * 0.32, 0);
    foot.add(fetlock);

    [-1, 1].forEach((s) => {
      const half = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.46, r * 0.62, r * 1.05, 10),
        nailMat,
      );
      half.scale.set(0.85, 1, 1.35);
      half.position.set(s * r * 0.42, -r * 0.28, r * 0.25);
      half.rotation.y = s * 0.12;
      foot.add(half);
    });
  } else if (opts.style === 'solid_hoof') {
    const fetlock = new THREE.Mesh(new THREE.SphereGeometry(r * 1.0, 12, 10), mainMat);
    fetlock.position.set(0, r * 0.38, 0);
    foot.add(fetlock);

    const pastern = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.78, r * 0.95, r * 0.75, 14),
      mainMat,
    );
    pastern.position.set(0, 0.04 * r, r * 0.12);
    pastern.rotation.x = 0.25;
    foot.add(pastern);

    const hoof = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.96, r * 1.18, r * 0.95, 16),
      nailMat,
    );
    hoof.scale.set(1, 1, 1.18);
    hoof.position.set(0, -r * 0.34, r * 0.22);
    foot.add(hoof);
  } else if (opts.style === 'elephant_foot') {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.05, r * 1.15, r * 0.72, 18),
      mainMat,
    );
    pad.position.set(0, -r * 0.18, 0);
    foot.add(pad);

    [-0.55, -0.18, 0.18, 0.55].forEach((ang) => {
      const nail = new THREE.Mesh(
        new THREE.SphereGeometry(r * 0.26, 10, 8),
        makeGlossy('#ebe3cf', 0.35, 0.05),
      );
      nail.scale.set(1, 0.85, 0.55);
      nail.position.set(Math.sin(ang) * r * 1.05, -r * 0.28, Math.cos(ang) * r * 1.05);
      foot.add(nail);
    });
  } else if (opts.style === 'talon') {
    [-0.45, 0, 0.45].forEach((ang) => {
      const toe = new THREE.Mesh(
        new THREE.CapsuleGeometry(r * 0.26, r * 1.1, 4, 8),
        mainMat,
      );
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = -ang;
      toe.position.set(Math.sin(ang) * r * 0.85, -r * 0.15, Math.cos(ang) * r * 0.85);
      foot.add(toe);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, r * 0.5, 6), nailMat);
      claw.rotation.x = Math.PI / 2 + 0.35;
      claw.position.set(Math.sin(ang) * r * 1.5, -r * 0.25, Math.cos(ang) * r * 1.5);
      foot.add(claw);
    });
    const rear = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.24, r * 0.75, 4, 8), mainMat);
    rear.rotation.x = Math.PI / 2;
    rear.position.set(0, -r * 0.15, -r * 0.65);
    foot.add(rear);
  } else if (opts.style === 'webbed') {
    const web = new THREE.Mesh(new THREE.ConeGeometry(r * 1.65, r * 2.1, 3), mainMat);
    web.rotation.x = Math.PI / 2;
    web.scale.set(1, 1, 0.22);
    web.position.set(0, -r * 0.12, r * 0.85);
    foot.add(web);
  } else if (opts.style === 'hand') {
    // Orient palm inward toward torso (-side * X) and thumb forward (+Z)
    const handOrient = new THREE.Group();
    handOrient.rotation.y = -side * (Math.PI / 2);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 14, 12), mainMat);
    palm.scale.set(0.95, 1.06, 0.48);
    palm.position.set(0, -r * 0.55, 0);
    handOrient.add(palm);

    // Subtle muscular palm pad at thumb base
    const thenar = new THREE.Mesh(new THREE.SphereGeometry(r * 0.45, 10, 8), mainMat);
    thenar.scale.set(0.8, 1.1, 0.65);
    thenar.position.set(side * r * 0.45, -r * 0.48, r * 0.26);
    handOrient.add(thenar);

    const fingers: FingerJointHandles[] = [];
    // Finger order arranged relative to thumb side so index is always closest to thumb
    const fingerSpecs = [
      { ox: side * 0.54, proxLen: r * 0.68, distLen: r * 0.5, rad: r * 0.2, spreadZ: -side * 0.08 },
      { ox: side * 0.18, proxLen: r * 0.76, distLen: r * 0.55, rad: r * 0.21, spreadZ: -side * 0.02 },
      { ox: -side * 0.18, proxLen: r * 0.7, distLen: r * 0.5, rad: r * 0.2, spreadZ: side * 0.03 },
      { ox: -side * 0.54, proxLen: r * 0.56, distLen: r * 0.42, rad: r * 0.18, spreadZ: side * 0.09 },
    ];

    fingerSpecs.forEach((f, idx) => {
      const proxPivot = new THREE.Group();
      proxPivot.position.set(f.ox * r * 1.25, -r * 1.12, r * 0.06);
      proxPivot.rotation.z = f.spreadZ;

      const knuckleBall = new THREE.Mesh(new THREE.SphereGeometry(f.rad * 0.95, 8, 8), mainMat);
      proxPivot.add(knuckleBall);

      const proxMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(f.rad, f.proxLen * 0.65, 4, 8),
        mainMat,
      );
      proxMesh.position.y = -f.proxLen * 0.5;
      proxPivot.add(proxMesh);

      const distPivot = new THREE.Group();
      distPivot.position.y = -f.proxLen;

      const pipBall = new THREE.Mesh(new THREE.SphereGeometry(f.rad * 0.92, 8, 8), mainMat);
      distPivot.add(pipBall);

      const distMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(f.rad * 0.88, f.distLen * 0.6, 4, 8),
        mainMat,
      );
      distMesh.position.y = -f.distLen * 0.5;
      distPivot.add(distMesh);

      // Natural relaxed resting finger curl (never stiffly flat open!)
      proxPivot.rotation.x = -(0.32 + idx * 0.09);
      distPivot.rotation.x = -(0.42 + idx * 0.1);

      proxPivot.add(distPivot);
      handOrient.add(proxPivot);
      fingers.push({ proxPivot, distPivot, baseSpreadZ: f.spreadZ });
    });

    // Articulated 2-joint Opposable Thumb
    const thumbProx = new THREE.Group();
    thumbProx.position.set(side * r * 0.78, -r * 0.48, r * 0.14);
    thumbProx.rotation.set(-0.22, 0, side * 0.42);

    const thumbBase = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 8, 8), mainMat);
    const thumbProxMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(r * 0.21, r * 0.42, 4, 8),
      mainMat,
    );
    thumbProxMesh.position.y = -r * 0.28;
    thumbProx.add(thumbBase, thumbProxMesh);

    const thumbDist = new THREE.Group();
    thumbDist.position.y = -r * 0.55;
    const thumbJoint = new THREE.Mesh(new THREE.SphereGeometry(r * 0.17, 8, 8), mainMat);
    const thumbDistMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(r * 0.18, r * 0.34, 4, 8),
      mainMat,
    );
    thumbDistMesh.position.y = -r * 0.22;
    thumbDist.rotation.x = -0.32;
    thumbDist.add(thumbJoint, thumbDistMesh);
    thumbProx.add(thumbDist);
    handOrient.add(thumbProx);

    foot.add(handOrient);
    const handRig: HandRigHandles = {
      side,
      wristPivot: foot,
      fingers,
      thumb: { proxPivot: thumbProx, distPivot: thumbDist },
    };
    foot.userData.handRig = handRig;
  } else if (opts.style === 'shoe') {
    const upper = new THREE.Mesh(new THREE.SphereGeometry(r * 1.15, 14, 12), mainMat);
    upper.scale.set(0.92, 0.68, 1.55);
    upper.position.set(0, -r * 0.04, r * 0.38);
    foot.add(upper);

    const sole = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.0, r * 1.08, r * 0.32, 14),
      makePBR({ color: '#e2e8f0', roughness: 0.75 }),
    );
    sole.scale.set(0.92, 1, 1.55);
    sole.position.set(0, -r * 0.38, r * 0.38);
    foot.add(sole);
  }

  return foot;
}

export function createAnatomicalLimb(opts: {
  upperLength: number;
  lowerLength: number;
  radiusTop: number;
  radiusMid: number;
  radiusBottom: number;
  color: string | number;
  lowerColor?: string | number;
  footStyle: FootStyle;
  footColor?: string | number;
  footAccent?: string | number;
  isPrimaryTint?: boolean;
  isHindLeg?: boolean;
  side?: -1 | 1;
}): {
  hipPivot: THREE.Group;
  kneePivot: THREE.Group;
  anklePivot: THREE.Group;
  handRig?: HandRigHandles;
} {
  const hipPivot = new THREE.Group();
  const upperMat = makePBR({ color: opts.color, roughness: 0.74 });
  const lowerMat = makePBR({ color: opts.lowerColor ?? opts.color, roughness: 0.74 });

  // Flush shoulder/hip cap matching cylinder top radius so rotation stays sealed without a round ball bulge
  const socketBall = new THREE.Mesh(
    new THREE.SphereGeometry(opts.radiusTop * 0.96, 14, 12),
    upperMat,
  );
  if (opts.isPrimaryTint) socketBall.userData.isPrimaryTint = true;
  hipPivot.add(socketBall);

  // Muscular upper limb (thigh / upper arm)
  const upperMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(opts.radiusTop, opts.radiusMid, opts.upperLength, 14),
    upperMat,
  );
  upperMesh.position.y = -opts.upperLength * 0.5;
  if (opts.isHindLeg) {
    upperMesh.scale.set(1.05, 1, 1.24);
  }
  if (opts.isPrimaryTint) upperMesh.userData.isPrimaryTint = true;
  hipPivot.add(upperMesh);

  // Knee / Elbow joint pivot
  const kneePivot = new THREE.Group();
  kneePivot.position.y = -opts.upperLength;

  // Flush internal joint cap (0.94x mid radius) so knees & elbows flex cleanly without a round ball connector
  const kneeBall = new THREE.Mesh(
    new THREE.SphereGeometry(opts.radiusMid * 0.94, 14, 12),
    lowerMat,
  );
  if (opts.isPrimaryTint && !opts.lowerColor) kneeBall.userData.isPrimaryTint = true;
  kneePivot.add(kneeBall);

  const lowerMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(opts.radiusMid * 0.96, opts.radiusBottom, opts.lowerLength, 14),
    lowerMat,
  );
  lowerMesh.position.y = -opts.lowerLength * 0.5;
  if (opts.isPrimaryTint && !opts.lowerColor) lowerMesh.userData.isPrimaryTint = true;
  kneePivot.add(lowerMesh);

  // Ankle / Wrist joint pivot with sculpted foot/hoof/paw/hand
  const anklePivot = createDetailedFoot({
    style: opts.footStyle,
    radius: opts.radiusBottom * 1.25,
    color: opts.footColor ?? opts.lowerColor ?? opts.color,
    accentColor: opts.footAccent,
    side: opts.side,
  });
  anklePivot.position.y = -opts.lowerLength;
  kneePivot.add(anklePivot);

  hipPivot.add(kneePivot);
  return {
    hipPivot,
    kneePivot,
    anklePivot,
    handRig: anklePivot.userData.handRig as HandRigHandles | undefined,
  };
}

export function createSculptedTorso(
  rx: number,
  ry: number,
  rz: number,
  color: string | number,
  map?: THREE.Texture,
  isPrimaryTint = true,
): THREE.Mesh {
  const geo = new THREE.SphereGeometry(1, 26, 20);
  geo.scale(rx, ry, rz);
  const mesh = new THREE.Mesh(
    geo,
    makePBR({ color, roughness: 0.72, metalness: 0.02, map }),
  );
  mesh.userData.isPrimaryTint = isPrimaryTint;
  return mesh;
}

export function createCurvedHorn(
  side: -1 | 1,
  scale = 1,
  color = '#ebe3cf',
  tipColor = '#27272a',
): THREE.Group {
  const horn = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.11 * scale, 0.05 * scale, 0.02 * scale),
    new THREE.Vector3(side * 0.18 * scale, 0.16 * scale, 0.07 * scale),
    new THREE.Vector3(side * 0.13 * scale, 0.27 * scale, 0.12 * scale),
  ]);
  const base = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 14, 0.038 * scale, 10, false),
    makeGlossy(color, 0.32, 0.05),
  );
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.032 * scale, 0.1 * scale, 10),
    makeGlossy(tipColor, 0.22, 0.1),
  );
  tip.position.set(side * 0.12 * scale, 0.29 * scale, 0.13 * scale);
  tip.rotation.set(0.35, 0, side * 0.45);
  horn.add(base, tip);
  return horn;
}

export function createSculptedEar(opts: {
  shape: 'round' | 'pointed' | 'floppy';
  radius: number;
  color: string | number;
  innerColor?: string | number;
  isPrimaryTint?: boolean;
}): THREE.Group {
  const ear = new THREE.Group();
  const outerMat = makePBR({ color: opts.color, roughness: 0.74 });
  const innerMat = makePBR({ color: opts.innerColor ?? '#e5a399', roughness: 0.78 });

  if (opts.shape === 'pointed') {
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(opts.radius * 0.85, opts.radius * 2.2, 12),
      outerMat,
    );
    outer.scale.set(1, 1, 0.45);
    outer.position.y = opts.radius * 0.8;
    if (opts.isPrimaryTint) outer.userData.isPrimaryTint = true;

    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(opts.radius * 0.5, opts.radius * 1.5, 10),
      innerMat,
    );
    inner.scale.set(1, 1, 0.3);
    inner.position.set(0, opts.radius * 0.65, opts.radius * 0.18);
    ear.add(outer, inner);
  } else if (opts.shape === 'floppy') {
    const flap = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.radius * 0.65, opts.radius * 1.5, 6, 10),
      outerMat,
    );
    flap.scale.set(0.85, 1, 0.42);
    flap.position.y = -opts.radius * 0.65;
    if (opts.isPrimaryTint) flap.userData.isPrimaryTint = true;
    ear.add(flap);
  } else {
    const outer = new THREE.Mesh(
      new THREE.SphereGeometry(opts.radius, 14, 12),
      outerMat,
    );
    outer.scale.set(0.95, 1.05, 0.42);
    if (opts.isPrimaryTint) outer.userData.isPrimaryTint = true;
    const inner = new THREE.Mesh(
      new THREE.SphereGeometry(opts.radius * 0.62, 12, 10),
      innerMat,
    );
    inner.scale.set(0.95, 1.0, 0.35);
    inner.position.z = opts.radius * 0.24;
    ear.add(outer, inner);
  }
  return ear;
}

export function createCurvedTail(
  length: number,
  radius: number,
  color: string | number,
  tipColor?: string | number,
  tuft = false,
): THREE.Group {
  const pivot = new THREE.Group();
  const baseJoint = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.96, 10, 8),
    makePBR({ color, roughness: 0.72 }),
  );
  pivot.add(baseJoint);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -length * 0.26, -length * 0.46),
    new THREE.Vector3(0, -length * 0.12, -length * 0.92),
  ]);
  const geo = new THREE.TubeGeometry(curve, 16, radius, 10, false);
  const tailMesh = new THREE.Mesh(geo, makePBR({ color, roughness: 0.72 }));
  tailMesh.userData.isPrimaryTint = true;
  pivot.add(tailMesh);

  if (tuft || tipColor) {
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(radius * (tuft ? 2.5 : 1.4), 12, 10),
      makePBR({ color: tipColor ?? color, roughness: 0.85 }),
    );
    tip.scale.set(1, 1, 1.4);
    tip.position.set(0, -length * 0.12, -length * 0.95);
    pivot.add(tip);
  }
  return pivot;
}
