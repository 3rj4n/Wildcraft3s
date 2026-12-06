import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getButterflyWingTexture, getTurtleShellTexture } from '../../engine/textures';
import {
  attachRig,
  createAnatomicalLimb,
  createEyePair,
  createSculptedTorso,
  FootStyle,
  RigHandles,
} from '../rigHelpers';

function buildBirdBase(opts: {
  bodyColor: string;
  bellyColor: string;
  headColor: string;
  wingColor: string;
  beakColor: string;
  beakStyle: 'pointed' | 'flat' | 'hooked';
  footStyle: FootStyle;
  bodyScale: [number, number, number];
  headRadius: number;
  wingSpan: number;
  legLen: number;
  hasCrest?: boolean;
  isPenguin?: boolean;
  isOwl?: boolean;
}): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    wings: [],
    wingElbows: [],
    legKind: 'bird',
  };

  const bodyY = opts.legLen + opts.bodyScale[1] * 0.65;
  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);

  const torso = createSculptedTorso(
    opts.bodyScale[0],
    opts.bodyScale[1],
    opts.bodyScale[2],
    opts.bodyColor,
  );
  body.add(torso);

  const chest = createSculptedTorso(
    opts.bodyScale[0] * 0.78,
    opts.bodyScale[1] * 0.78,
    opts.bodyScale[2] * 0.7,
    opts.bellyColor,
    undefined,
    false,
  );
  chest.position.set(0, -opts.bodyScale[1] * 0.08, opts.bodyScale[2] * 0.28);
  body.add(chest);

  // Head attached directly to body
  const head = new THREE.Group();
  head.position.set(
    0,
    opts.bodyScale[1] * 0.82,
    opts.isPenguin || opts.isOwl ? 0.04 : opts.bodyScale[2] * 0.46,
  );
  const neckBridge = new THREE.Mesh(
    new THREE.SphereGeometry(opts.headRadius * 0.78, 12, 10),
    makePBR({ color: opts.headColor, roughness: 0.68 }),
  );
  neckBridge.position.set(0, -opts.headRadius * 0.55, -0.02);
  head.add(neckBridge);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(opts.headRadius, 18, 16),
    makePBR({ color: opts.headColor, roughness: 0.68 }),
  );
  head.add(skull);

  if (opts.isOwl) {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(opts.headRadius * 0.85, opts.headRadius * 0.85, 0.04, 18),
      makePBR({ color: '#f3e5cc', roughness: 0.8 }),
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.z = opts.headRadius * 0.78;
    head.add(disc);
    [-1, 1].forEach((s) => {
      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(0.05, 0.14, 8),
        makePBR({ color: opts.headColor, roughness: 0.75 }),
      );
      tuft.position.set(s * opts.headRadius * 0.68, opts.headRadius * 0.88, 0);
      tuft.rotation.z = -s * 0.35;
      head.add(tuft);
    });
  }

  head.add(
    createEyePair(
      opts.headRadius * 0.45,
      opts.headRadius * 0.14,
      opts.headRadius * 0.8,
      opts.isOwl ? opts.headRadius * 0.28 : opts.headRadius * 0.17,
      opts.isOwl ? 0xd97706 : 0x18181b,
    ),
  );

  // Beak
  const beakMat = makeGlossy(opts.beakColor, 0.3, 0.05);
  let beak: THREE.Mesh;
  if (opts.beakStyle === 'flat') {
    beak = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.2), beakMat);
    beak.position.set(0, -0.02, opts.headRadius + 0.07);
  } else if (opts.beakStyle === 'hooked') {
    beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 10), beakMat);
    beak.rotation.x = Math.PI / 2 + 0.35;
    beak.position.set(0, -0.02, opts.headRadius + 0.06);
  } else {
    beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 10), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.02, opts.headRadius + 0.06);
  }
  head.add(beak);

  if (opts.hasCrest) {
    const comb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 8),
      makePBR({ color: '#dc2626', roughness: 0.55 }),
    );
    comb.scale.set(0.5, 1.3, 1.6);
    comb.position.set(0, opts.headRadius + 0.04, 0.02);
    head.add(comb);
  }

  body.add(head);
  rig.head = head;

  // 2-Segment Articulated Wings attached directly to body with shoulder & wing-elbow joints
  [-1, 1].forEach((side) => {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * opts.bodyScale[0] * 0.78, opts.bodyScale[1] * 0.16, 0.02);
    const shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 10, 8),
      makePBR({ color: opts.wingColor, roughness: 0.72 }),
    );
    shoulder.scale.set(0.95, 0.48, 0.75);
    wingPivot.add(shoulder);

    if (opts.isPenguin) {
      const flipper = new THREE.Mesh(
        new THREE.SphereGeometry(opts.wingSpan * 0.5, 14, 12),
        makePBR({ color: opts.wingColor, roughness: 0.72 }),
      );
      flipper.scale.set(0.28, 1.0, 0.35);
      flipper.position.set(side * 0.05, -0.18, 0);
      wingPivot.add(flipper);
      const wingElbow = new THREE.Group();
      wingPivot.add(wingElbow);
      rig.wingElbows?.push(wingElbow);
    } else {
      const innerSpan = opts.wingSpan * 0.45;
      const outerSpan = opts.wingSpan * 0.55;
      const innerWing = new THREE.Mesh(
        new THREE.SphereGeometry(innerSpan * 0.55, 12, 10),
        makePBR({ color: opts.wingColor, roughness: 0.72 }),
      );
      innerWing.scale.set(1.0, 0.2, 0.52);
      innerWing.position.x = side * innerSpan * 0.46;
      wingPivot.add(innerWing);

      const wingElbow = new THREE.Group();
      wingElbow.position.x = side * innerSpan * 0.92;
      const elbowCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.034, 10, 8),
        makePBR({ color: opts.wingColor, roughness: 0.72 }),
      );
      elbowCap.scale.set(0.9, 0.4, 0.65);
      wingElbow.add(elbowCap);

      const outerWing = new THREE.Mesh(
        new THREE.SphereGeometry(outerSpan * 0.52, 12, 10),
        makePBR({ color: opts.wingColor, roughness: 0.72 }),
      );
      outerWing.scale.set(1.05, 0.15, 0.4);
      outerWing.position.x = side * outerSpan * 0.44;
      wingElbow.add(outerWing);

      wingPivot.add(wingElbow);
      rig.wingElbows?.push(wingElbow);
    }

    body.add(wingPivot);
    rig.wings?.push(wingPivot);
  });

  // Tail feathers attached to body
  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(opts.bodyScale[0] * 0.55, opts.bodyScale[2] * 0.9, 10),
    makePBR({ color: opts.wingColor, roughness: 0.75 }),
  );
  tail.rotation.x = -Math.PI / 2 + 0.35;
  tail.scale.set(1, 1, 0.25);
  tail.position.set(0, 0.05, -opts.bodyScale[2] * 0.92);
  body.add(tail);
  rig.tail = tail;

  // Anatomical bird legs with knees, ankles & talons/webbed feet attached to body
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: opts.legLen * 0.52,
      lowerLength: opts.legLen * 0.55,
      radiusTop: 0.044,
      radiusMid: 0.032,
      radiusBottom: 0.024,
      color: opts.bodyColor,
      lowerColor: opts.beakColor,
      footStyle: opts.footStyle,
      footColor: opts.beakColor,
      footAccent: '#1c1917',
      side,
    });
    hipPivot.position.set(side * opts.bodyScale[0] * 0.44, -opts.bodyScale[1] * 0.55, 0);
    // Natural perched bird knee bend
    hipPivot.rotation.x = 0.24;
    kneePivot.rotation.x = -0.32;
    anklePivot.rotation.x = 0.08;
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createChicken(): THREE.Group {
  return buildBirdBase({
    bodyColor: '#f5efe6',
    bellyColor: '#ffffff',
    headColor: '#f5efe6',
    wingColor: '#e7dfd3',
    beakColor: '#f59e0b',
    beakStyle: 'pointed',
    footStyle: 'talon',
    bodyScale: [0.22, 0.22, 0.28],
    headRadius: 0.13,
    wingSpan: 0.32,
    legLen: 0.22,
    hasCrest: true,
  });
}

export function createDuck(): THREE.Group {
  return buildBirdBase({
    bodyColor: '#6b5b4e',
    bellyColor: '#d6cbb9',
    headColor: '#1f6e49',
    wingColor: '#4e4238',
    beakColor: '#f97316',
    beakStyle: 'flat',
    footStyle: 'webbed',
    bodyScale: [0.22, 0.2, 0.34],
    headRadius: 0.13,
    wingSpan: 0.42,
    legLen: 0.18,
  });
}

export function createPenguin(): THREE.Group {
  return buildBirdBase({
    bodyColor: '#1e2430',
    bellyColor: '#f8fafc',
    headColor: '#1e2430',
    wingColor: '#1e2430',
    beakColor: '#f59e0b',
    beakStyle: 'pointed',
    footStyle: 'webbed',
    bodyScale: [0.28, 0.42, 0.25],
    headRadius: 0.18,
    wingSpan: 0.42,
    legLen: 0.14,
    isPenguin: true,
  });
}

export function createEagle(): THREE.Group {
  const eagle = buildBirdBase({
    bodyColor: '#5c3c24',
    bellyColor: '#4a2f1b',
    headColor: '#f8fafc',
    wingColor: '#432917',
    beakColor: '#facc15',
    beakStyle: 'hooked',
    footStyle: 'talon',
    bodyScale: [0.26, 0.28, 0.44],
    headRadius: 0.17,
    wingSpan: 1.05,
    legLen: 0.24,
  });
  eagle.userData.skipGroundSnap = true;
  return eagle;
}

export function createOwl(): THREE.Group {
  return buildBirdBase({
    bodyColor: '#7a583b',
    bellyColor: '#e6c896',
    headColor: '#7a583b',
    wingColor: '#5c4028',
    beakColor: '#f59e0b',
    beakStyle: 'hooked',
    footStyle: 'talon',
    bodyScale: [0.24, 0.3, 0.22],
    headRadius: 0.19,
    wingSpan: 0.54,
    legLen: 0.16,
    isOwl: true,
  });
}

export function createParrot(): THREE.Group {
  const parrot = buildBirdBase({
    bodyColor: '#dc2626',
    bellyColor: '#ef4444',
    headColor: '#dc2626',
    wingColor: '#2563eb',
    beakColor: '#fde047',
    beakStyle: 'hooked',
    footStyle: 'talon',
    bodyScale: [0.2, 0.28, 0.24],
    headRadius: 0.16,
    wingSpan: 0.65,
    legLen: 0.18,
  });
  parrot.userData.skipGroundSnap = true;
  return parrot;
}

export function createCrocodile(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'reptile',
  };
  const green = '#486b3a';
  const belly = '#a8bc86';

  const body = new THREE.Group();
  body.position.set(0, 0.24, 0);
  body.add(createSculptedTorso(0.32, 0.18, 0.85, green));
  const under = createSculptedTorso(0.28, 0.12, 0.78, belly, undefined, false);
  under.position.y = -0.08;
  body.add(under);

  for (let i = -3; i <= 3; i++) {
    const ridge = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.11, 6),
      makePBR({ color: '#334d28', roughness: 0.8 }),
    );
    ridge.position.set(0, 0.18, i * 0.2);
    body.add(ridge);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.04, 0.82);
  const snout = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.12, 0.62),
    makePBR({ color: green, roughness: 0.78 }),
  );
  snout.position.set(0, 0.02, 0.24);
  snout.userData.isPrimaryTint = true;
  head.add(snout);

  const jaw = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.08, 0.56),
    makePBR({ color: belly, roughness: 0.72 }),
  );
  jaw.position.set(0, -0.07, 0.22);
  head.add(jaw);
  rig.jaw = jaw;

  // Crocodile teeth
  for (let t = 0; t < 4; t++) {
    [-1, 1].forEach((side) => {
      const tooth = new THREE.Mesh(
        new THREE.ConeGeometry(0.015, 0.045, 6),
        makeGlossy('#f8fafc', 0.2, 0),
      );
      tooth.rotation.x = Math.PI;
      tooth.position.set(side * 0.13, -0.04, 0.1 + t * 0.13);
      head.add(tooth);
    });
  }

  head.add(createEyePair(0.11, 0.12, 0.05, 0.045, 0xd97706));
  body.add(head);
  rig.head = head;

  [
    [-0.28, 0.45, false],
    [0.28, 0.45, false],
    [-0.28, -0.45, true],
    [0.28, -0.45, true],
  ].forEach(([lx, lz, isHind]) => {
    const side = (lx as number) < 0 ? -1 : 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.14,
      lowerLength: 0.12,
      radiusTop: 0.075,
      radiusMid: 0.06,
      radiusBottom: 0.05,
      color: green,
      footStyle: 'paw',
      footColor: green,
      footAccent: '#27272a',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side,
    });
    hipPivot.position.set(lx as number, -0.04, lz as number);
    // Sprawling reptile elbow / knee outward posture
    hipPivot.rotation.z = side * 0.44;
    kneePivot.rotation.z = -side * 0.42;
    anklePivot.rotation.z = -side * 0.02;
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.95, 10),
    makePBR({ color: green, roughness: 0.78 }),
  );
  tail.rotation.x = -Math.PI / 2;
  tail.scale.set(1, 1, 0.6);
  tail.position.set(0, -0.02, -1.12);
  tail.userData.isPrimaryTint = true;
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createTurtle(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'reptile',
  };
  const skin = '#5b7c3e';

  const body = new THREE.Group();
  body.position.set(0, 0.24, 0);
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    makePBR({ color: '#ffffff', map: getTurtleShellTexture(), roughness: 0.6 }),
  );
  shell.scale.set(1, 0.85, 1.25);
  body.add(shell);

  const plastron = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.36, 0.08, 18),
    makePBR({ color: '#c4a668', roughness: 0.75 }),
  );
  plastron.scale.set(1, 1, 1.22);
  body.add(plastron);

  const head = new THREE.Group();
  head.position.set(0, 0.04, 0.54);
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.2, 12),
    makePBR({ color: skin, roughness: 0.7 }),
  );
  neck.rotation.x = Math.PI / 2;
  neck.position.z = -0.1;
  head.add(neck);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 14),
    makePBR({ color: skin, roughness: 0.7 }),
  );
  skull.scale.set(0.95, 0.85, 1.2);
  skull.userData.isPrimaryTint = true;
  head.add(skull);
  head.add(createEyePair(0.08, 0.04, 0.12, 0.032, 0x18181b));
  body.add(head);
  rig.head = head;

  [
    [-0.28, 0.26, false],
    [0.28, 0.26, false],
    [-0.28, -0.26, true],
    [0.28, -0.26, true],
  ].forEach(([lx, lz, isHind]) => {
    const side = (lx as number) < 0 ? -1 : 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.12,
      lowerLength: 0.12,
      radiusTop: 0.072,
      radiusMid: 0.06,
      radiusBottom: 0.05,
      color: skin,
      footStyle: 'paw',
      footColor: skin,
      footAccent: '#3f3f46',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side,
    });
    hipPivot.position.set(lx as number, -0.02, lz as number);
    hipPivot.rotation.z = side * 0.42;
    kneePivot.rotation.z = -side * 0.4;
    anklePivot.rotation.z = -side * 0.02;
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createSnake(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { segments: [] };
  const green = '#3a8c4a';
  const belly = '#d4b83b';

  for (let i = 0; i < 10; i++) {
    const r = 0.13 * (1 - i * 0.075);
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(r, 14, 12),
      makePBR({ color: i % 2 === 0 ? green : '#2f733d', roughness: 0.48 }),
    );
    seg.scale.set(1, 0.85, 1.35);
    seg.position.set(Math.sin(i * 0.65) * 0.14, r * 0.85, 0.45 - i * 0.16);
    if (i % 2 === 0) seg.userData.isPrimaryTint = true;
    root.add(seg);
    rig.segments?.push(seg);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.14, 0.6);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 14),
    makePBR({ color: green, roughness: 0.48 }),
  );
  skull.scale.set(1.1, 0.72, 1.35);
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const tongue = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.01, 0.16),
    makePBR({ color: '#ef4444', roughness: 0.4 }),
  );
  tongue.position.set(0, -0.02, 0.24);
  head.add(tongue);
  head.add(createEyePair(0.09, 0.05, 0.12, 0.032, belly === '#d4b83b' ? 0xd97706 : 0x18181b));
  root.add(head);
  rig.head = head;

  attachRig(root, rig);
  return root;
}

export function createFish(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { wings: [] };
  const orange = '#f97316';
  const stripe = '#ffffff';

  const body = new THREE.Group();
  body.position.set(0, 0.45, 0);
  body.add(createSculptedTorso(0.18, 0.26, 0.42, orange));

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.12, 16),
    makePBR({ color: stripe, roughness: 0.35 }),
  );
  band.rotation.x = Math.PI / 2;
  band.scale.set(0.95, 1, 1.35);
  body.add(band);

  body.add(createEyePair(0.1, 0.06, 0.28, 0.042, 0x18181b));

  const dorsal = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.24, 8),
    makePBR({ color: orange, roughness: 0.4 }),
  );
  dorsal.rotation.x = -0.5;
  dorsal.scale.set(0.35, 1, 1.5);
  dorsal.position.set(0, 0.24, -0.04);
  dorsal.userData.isPrimaryTint = true;
  body.add(dorsal);

  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.18, 8),
      makePBR({ color: stripe, roughness: 0.4 }),
    );
    fin.rotation.z = side * 1.1;
    fin.scale.set(1, 1, 0.35);
    fin.position.set(side * 0.16, -0.04, 0.08);
    body.add(fin);
    rig.wings?.push(fin);
  });

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.26, 8),
    makePBR({ color: orange, roughness: 0.4 }),
  );
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(0.28, 1, 1);
  tail.position.set(0, 0, -0.45);
  tail.userData.isPrimaryTint = true;
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createButterfly(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { wings: [] };
  const wingTex = getButterflyWingTexture();

  const body = new THREE.Group();
  body.position.set(0, 1.2, 0);
  const thorax = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.045, 0.26, 6, 10),
    makePBR({ color: '#1f2937', roughness: 0.6 }),
  );
  thorax.rotation.x = Math.PI / 2;
  body.add(thorax);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    makePBR({ color: '#1f2937', roughness: 0.6 }),
  );
  head.position.z = 0.16;
  body.add(head);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.26, 0.28, 0.46, 0.22, 0.42, 0.02);
  wingShape.bezierCurveTo(0.36, -0.14, 0.16, -0.22, 0, -0.05);
  const wingGeo = new THREE.ShapeGeometry(wingShape);
  const wingMat = makePBR({
    color: '#ffffff',
    map: wingTex,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  [-1, 1].forEach((side) => {
    const wingPivot = new THREE.Group();
    const wMesh = new THREE.Mesh(wingGeo, wingMat);
    wMesh.rotation.x = -Math.PI / 2;
    if (side === -1) wMesh.scale.x = -1;
    wingPivot.add(wMesh);
    wingPivot.position.set(side * 0.03, 0.02, 0);
    body.add(wingPivot);
    rig.wings?.push(wingPivot);
  });

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}
