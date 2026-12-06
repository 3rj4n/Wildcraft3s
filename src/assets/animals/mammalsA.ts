import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getGiraffeTexture, getTigerTexture, getZebraTexture } from '../../engine/textures';
import {
  attachRig,
  createAnatomicalLimb,
  createCurvedTail,
  createEyePair,
  createSculptedEar,
  createSculptedTorso,
  FootStyle,
  RigHandles,
} from '../rigHelpers';

interface QuadrupedSpec {
  id: string;
  color: string;
  accent: string;
  bodySize: [number, number, number];
  legLength: number;
  legRadius: number;
  neckLen: number;
  neckAngle: number;
  headRadius: number;
  snoutLen: number;
  earShape: 'round' | 'pointed' | 'floppy';
  footStyle: FootStyle;
  texture?: THREE.Texture;
}

function buildGenericQuadruped(spec: QuadrupedSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };

  const [rx, ry, rz] = spec.bodySize;
  const bodyY = spec.legLength + ry * 0.42;
  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);

  // Main Ribcage & Pelvis sculpted torso
  const torso = createSculptedTorso(
    rx,
    ry,
    rz,
    spec.texture ? '#ffffff' : spec.color,
    spec.texture,
    !spec.texture,
  );
  body.add(torso);

  // Chest fullness so shoulders and neck blend seamlessly
  const chest = createSculptedTorso(
    rx * 0.88,
    ry * 0.85,
    rz * 0.48,
    spec.texture ? '#ffffff' : spec.color,
    spec.texture,
    !spec.texture,
  );
  chest.position.set(0, ry * 0.08, rz * 0.46);
  body.add(chest);

  // Belly highlight
  const belly = createSculptedTorso(
    rx * 0.7,
    ry * 0.48,
    rz * 0.72,
    spec.id === 'lion' || spec.id === 'fox' || spec.id === 'wolf' ? '#f3e5cc' : spec.color,
    undefined,
    false,
  );
  belly.position.set(0, -ry * 0.38, 0);
  body.add(belly);

  // Neck + Head attached directly to body
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, ry * 0.28, rz * 0.62);
  neckPivot.rotation.x = spec.neckAngle;

  // Neck base collar embedded in chest
  const neckBase = new THREE.Mesh(
    new THREE.SphereGeometry(spec.headRadius * 0.78, 16, 14),
    makePBR({ color: spec.texture ? '#ffffff' : spec.color, map: spec.texture, roughness: 0.72 }),
  );
  if (!spec.texture) neckBase.userData.isPrimaryTint = true;
  neckPivot.add(neckBase);

  if (spec.neckLen > 0.05) {
    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.headRadius * 0.56, spec.headRadius * 0.78, spec.neckLen, 16),
      makePBR({ color: spec.texture ? '#ffffff' : spec.color, map: spec.texture, roughness: 0.72 }),
    );
    neckMesh.position.y = spec.neckLen * 0.5;
    if (!spec.texture) neckMesh.userData.isPrimaryTint = true;
    neckPivot.add(neckMesh);
  }
  body.add(neckPivot);
  rig.neck = neckPivot;

  const headPivot = new THREE.Group();
  headPivot.position.set(0, spec.neckLen, 0.06);
  headPivot.rotation.x = -spec.neckAngle * 0.65;
  neckPivot.add(headPivot);
  rig.head = headPivot;

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(spec.headRadius, 22, 18),
    makePBR({ color: spec.texture ? '#ffffff' : spec.color, map: spec.texture, roughness: 0.68 }),
  );
  skull.scale.set(1, 0.94, 1.08);
  if (!spec.texture) skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  // Cheek tufts / bridge
  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(spec.headRadius * 0.54, 16, 14),
    makePBR({
      color: spec.id === 'zebra' ? '#27272a' : spec.id === 'fox' ? '#f8fafc' : '#efe1cc',
      roughness: 0.65,
    }),
  );
  muzzle.scale.set(0.95, 0.74, 1 + spec.snoutLen);
  muzzle.position.set(0, -spec.headRadius * 0.18, spec.headRadius * (0.72 + spec.snoutLen * 0.35));
  headPivot.add(muzzle);

  // Nose + nostrils
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(spec.headRadius * 0.21, 12, 10),
    makeGlossy(0x1f1916, 0.16, 0.05),
  );
  nose.scale.set(1.25, 0.85, 0.85);
  nose.position.set(0, -spec.headRadius * 0.05, spec.headRadius * (1.22 + spec.snoutLen * 0.65));
  headPivot.add(nose);

  // Mouth / Jaw
  const jaw = new THREE.Mesh(
    new THREE.SphereGeometry(spec.headRadius * 0.34, 12, 10),
    makePBR({ color: '#c48f7b', roughness: 0.6 }),
  );
  jaw.scale.set(1, 0.44, 1.1);
  jaw.position.set(0, -spec.headRadius * 0.38, spec.headRadius * (0.75 + spec.snoutLen * 0.3));
  headPivot.add(jaw);
  rig.jaw = jaw;

  // Eyes
  const eyes = createEyePair(
    spec.headRadius * 0.46,
    spec.headRadius * 0.2,
    spec.headRadius * 0.82,
    spec.headRadius * 0.17,
    spec.id === 'wolf' ? 0xd97706 : 0x261a12,
  );
  headPivot.add(eyes);

  // Sculpted Ears
  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: spec.earShape,
      radius: spec.headRadius * 0.32,
      color: spec.color,
      isPrimaryTint: !spec.texture,
    });
    ear.position.set(side * spec.headRadius * 0.68, spec.headRadius * 0.7, -spec.headRadius * 0.08);
    ear.rotation.z = -side * 0.36;
    headPivot.add(ear);
    rig.ears?.push(ear);
  });

  // 4 Anatomical 2-Segment Limbs attached directly to BODY!
  const upperLen = spec.legLength * 0.56;
  const lowerLen = spec.legLength * 0.52;
  const legOffsets: [number, number, boolean][] = [
    [-rx * 0.6, rz * 0.5, false],
    [rx * 0.6, rz * 0.5, false],
    [-rx * 0.62, -rz * 0.5, true],
    [rx * 0.62, -rz * 0.5, true],
  ];
  legOffsets.forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: upperLen,
      lowerLength: lowerLen,
      radiusTop: spec.legRadius * (isHind ? 1.25 : 1.12),
      radiusMid: spec.legRadius * 0.88,
      radiusBottom: spec.legRadius * 0.68,
      color: spec.texture ? '#f5f5f4' : spec.color,
      footStyle: spec.footStyle,
      footColor: spec.footStyle === 'paw' ? (spec.texture ? '#f5f5f4' : spec.color) : '#26211d',
      footAccent: '#1c1917',
      isPrimaryTint: !spec.texture,
      isHindLeg: isHind,
      side: lx < 0 ? -1 : 1,
    });
    // Embedded inside torso lower ribcage/pelvis so it NEVER detaches!
    hipPivot.position.set(lx, -ry * 0.18, lz);
    // Natural quadruped elbow (front) and stifle/hock (hind) stance
    if (isHind) {
      hipPivot.rotation.x = -0.24;
      kneePivot.rotation.x = 0.38;
      anklePivot.rotation.x = -0.14;
    } else {
      hipPivot.rotation.x = 0.14;
      kneePivot.rotation.x = -0.18;
      anklePivot.rotation.x = 0.04;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Tail attached directly to body
  const tail = createCurvedTail(
    rz * 0.85,
    spec.legRadius * 0.44,
    spec.color,
    spec.accent,
    spec.id === 'lion' || spec.id === 'zebra' || spec.id === 'giraffe',
  );
  tail.position.set(0, ry * 0.14, -rz * 0.88);
  body.add(tail);
  rig.tail = tail;

  // Species-specific sculpted features
  if (spec.id === 'lion') {
    const maneGroup = new THREE.Group();
    const maneMat = makePBR({ color: spec.accent, roughness: 0.88 });
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(spec.headRadius * 0.44, 12, 10), maneMat);
      puff.position.set(
        Math.cos(ang) * spec.headRadius * 0.84,
        Math.sin(ang) * spec.headRadius * 0.84,
        -spec.headRadius * 0.14,
      );
      puff.scale.set(1, 1, 0.9);
      maneGroup.add(puff);
    }
    const ruff = new THREE.Mesh(
      new THREE.TorusGeometry(spec.headRadius * 0.86, spec.headRadius * 0.36, 12, 22),
      maneMat,
    );
    ruff.position.z = -spec.headRadius * 0.18;
    maneGroup.add(ruff);
    headPivot.add(maneGroup);
  }

  if (spec.id === 'tiger' || spec.id === 'lion') {
    [-1, 1].forEach((side) => {
      for (let w = -1; w <= 1; w += 2) {
        const whisker = new THREE.Mesh(
          new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6),
          makePBR({ color: 0xf8fafc, roughness: 0.4 }),
        );
        whisker.rotation.z = Math.PI / 2 + w * 0.12;
        whisker.position.set(side * spec.headRadius * 0.55, -spec.headRadius * 0.18 + w * 0.03, spec.headRadius * 0.9);
        headPivot.add(whisker);
      }
    });
  }

  if (spec.id === 'giraffe') {
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.036, 0.24, 10),
        makePBR({ color: '#75461b', roughness: 0.6 }),
      );
      horn.position.set(side * 0.1, spec.headRadius * 0.95, -0.05);
      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 10, 8),
        makePBR({ color: '#422006', roughness: 0.7 }),
      );
      knob.position.y = 0.13;
      horn.add(knob);
      headPivot.add(horn);
    });
    for (let m = 0; m < 7; m++) {
      const tuft = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.16, 0.1),
        makePBR({ color: '#75461b', roughness: 0.85 }),
      );
      tuft.position.set(0, 0.18 + m * 0.17, -0.16);
      neckPivot.add(tuft);
    }
  }

  if (spec.id === 'zebra') {
    for (let m = 0; m < 6; m++) {
      const crest = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.12, 0.12),
        makePBR({ color: m % 2 === 0 ? '#18181b' : '#f4f4f5', roughness: 0.85 }),
      );
      crest.position.set(0, 0.12 + m * 0.1, -0.18);
      neckPivot.add(crest);
    }
  }

  if (spec.id === 'fox' || spec.id === 'wolf') {
    tail.scale.set(1.5, 1.5, 1.25);
  }

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createLion(): THREE.Group {
  return buildGenericQuadruped({
    id: 'lion',
    color: '#d99b38',
    accent: '#7a4419',
    bodySize: [0.42, 0.38, 0.72],
    legLength: 0.56,
    legRadius: 0.11,
    neckLen: 0.24,
    neckAngle: 0.35,
    headRadius: 0.31,
    snoutLen: 0.25,
    earShape: 'round',
    footStyle: 'paw',
  });
}

export function createTiger(): THREE.Group {
  return buildGenericQuadruped({
    id: 'tiger',
    color: '#e87a24',
    accent: '#1b1613',
    bodySize: [0.41, 0.37, 0.76],
    legLength: 0.54,
    legRadius: 0.11,
    neckLen: 0.2,
    neckAngle: 0.38,
    headRadius: 0.3,
    snoutLen: 0.24,
    earShape: 'round',
    footStyle: 'paw',
    texture: getTigerTexture('#e87a24'),
  });
}

export function createGiraffe(): THREE.Group {
  return buildGenericQuadruped({
    id: 'giraffe',
    color: '#e6b84c',
    accent: '#75461b',
    bodySize: [0.38, 0.38, 0.65],
    legLength: 1.05,
    legRadius: 0.085,
    neckLen: 1.25,
    neckAngle: 0.28,
    headRadius: 0.23,
    snoutLen: 0.45,
    earShape: 'pointed',
    footStyle: 'cloven_hoof',
    texture: getGiraffeTexture('#e6b84c'),
  });
}

export function createZebra(): THREE.Group {
  return buildGenericQuadruped({
    id: 'zebra',
    color: '#f3f4f6',
    accent: '#18181b',
    bodySize: [0.38, 0.36, 0.68],
    legLength: 0.68,
    legRadius: 0.08,
    neckLen: 0.52,
    neckAngle: 0.45,
    headRadius: 0.24,
    snoutLen: 0.42,
    earShape: 'pointed',
    footStyle: 'solid_hoof',
    texture: getZebraTexture(),
  });
}

export function createBear(): THREE.Group {
  return buildGenericQuadruped({
    id: 'bear',
    color: '#6d4428',
    accent: '#9c6e4b',
    bodySize: [0.54, 0.48, 0.78],
    legLength: 0.52,
    legRadius: 0.16,
    neckLen: 0.14,
    neckAngle: 0.4,
    headRadius: 0.34,
    snoutLen: 0.25,
    earShape: 'round',
    footStyle: 'paw',
  });
}

export function createWolf(): THREE.Group {
  return buildGenericQuadruped({
    id: 'wolf',
    color: '#78808a',
    accent: '#d4d9df',
    bodySize: [0.33, 0.32, 0.64],
    legLength: 0.54,
    legRadius: 0.08,
    neckLen: 0.24,
    neckAngle: 0.42,
    headRadius: 0.24,
    snoutLen: 0.52,
    earShape: 'pointed',
    footStyle: 'paw',
  });
}

export function createFox(): THREE.Group {
  return buildGenericQuadruped({
    id: 'fox',
    color: '#d95b26',
    accent: '#f8fafc',
    bodySize: [0.27, 0.25, 0.54],
    legLength: 0.44,
    legRadius: 0.065,
    neckLen: 0.2,
    neckAngle: 0.38,
    headRadius: 0.22,
    snoutLen: 0.55,
    earShape: 'pointed',
    footStyle: 'paw',
  });
}

export function createElephant(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    trunk: [],
    legKind: 'pillar',
  };
  const grey = '#8d969e';
  const bellyGrey = '#a3acb4';

  const legLen = 0.78;
  const bodyY = legLen + 0.36;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.68, 0.62, 0.88, grey));
  const rump = createSculptedTorso(0.55, 0.48, 0.52, bellyGrey, undefined, false);
  rump.position.set(0, -0.15, -0.2);
  body.add(rump);

  // Head attached to body via thick neck collar
  const head = new THREE.Group();
  head.position.set(0, 0.24, 0.84);
  const neckBridge = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 18, 16),
    makePBR({ color: grey, roughness: 0.78 }),
  );
  neckBridge.position.set(0, -0.06, -0.22);
  neckBridge.userData.isPrimaryTint = true;
  head.add(neckBridge);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 24, 18),
    makePBR({ color: grey, roughness: 0.78 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  head.add(createEyePair(0.24, 0.1, 0.38, 0.065, 0x261a12));

  // Large flapping ears
  [-1, 1].forEach((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.4, 0.08, -0.06);
    const earShape = new THREE.Shape();
    earShape.moveTo(0, 0.28);
    earShape.bezierCurveTo(side * 0.54, 0.44, side * 0.6, -0.25, side * 0.14, -0.34);
    earShape.bezierCurveTo(0, -0.25, 0, 0.1, 0, 0.28);
    const earGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    const earMesh = new THREE.Mesh(earGeo, makePBR({ color: grey, roughness: 0.82 }));
    earMesh.userData.isPrimaryTint = true;
    earPivot.add(earMesh);
    head.add(earPivot);
    rig.ears?.push(earPivot);
  });

  // Ivory Tusks with lip collar
  [-1, 1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, -0.14, 0.34),
      new THREE.Vector3(side * 0.22, -0.22, 0.58),
      new THREE.Vector3(side * 0.18, -0.06, 0.8),
    ]);
    const tusk = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.044, 10, false),
      makeGlossy('#f5edd9', 0.2, 0.05),
    );
    head.add(tusk);
  });

  // Articulated 4-segment Trunk
  let parentNode: THREE.Object3D = head;
  let offset = new THREE.Vector3(0, -0.08, 0.4);
  for (let s = 0; s < 4; s++) {
    const segPivot = new THREE.Group();
    segPivot.position.copy(offset);
    const rTop = 0.135 - s * 0.02;
    const rBot = 0.115 - s * 0.02;
    const segLen = 0.25;
    const joint = new THREE.Mesh(
      new THREE.SphereGeometry(rTop * 0.96, 12, 10),
      makePBR({ color: grey, roughness: 0.76 }),
    );
    joint.userData.isPrimaryTint = true;
    const segMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, segLen, 14),
      makePBR({ color: grey, roughness: 0.76 }),
    );
    segMesh.position.y = -segLen * 0.5;
    segMesh.userData.isPrimaryTint = true;
    segPivot.add(joint, segMesh);
    parentNode.add(segPivot);
    rig.trunk?.push(segPivot);
    parentNode = segPivot;
    offset = new THREE.Vector3(0, -segLen, 0.01);
  }

  body.add(head);
  rig.head = head;

  // Pillar Legs with toenails attached directly to body!
  const legPos: [number, number, boolean][] = [
    [-0.38, 0.42, false],
    [0.38, 0.42, false],
    [-0.38, -0.42, true],
    [0.38, -0.42, true],
  ];
  legPos.forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.52,
      lowerLength: legLen * 0.48,
      radiusTop: 0.21,
      radiusMid: 0.18,
      radiusBottom: 0.17,
      color: grey,
      footStyle: 'elephant_foot',
      footColor: grey,
      isPrimaryTint: true,
      isHindLeg: isHind,
      side: lx < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx, -0.18, lz);
    if (isHind) {
      hipPivot.rotation.x = -0.08;
      kneePivot.rotation.x = 0.12;
      anklePivot.rotation.x = -0.04;
    } else {
      hipPivot.rotation.x = 0.05;
      kneePivot.rotation.x = -0.06;
      anklePivot.rotation.x = 0.01;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Tail attached to body
  const tail = createCurvedTail(0.55, 0.032, grey, '#262626', true);
  tail.position.set(0, 0.05, -0.84);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createMonkey(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    arms: [],
    elbows: [],
    wrists: [],
    hands: [],
    ears: [],
    legKind: 'human',
  };
  const fur = '#8c5a32';
  const skin = '#e6c29f';

  const body = new THREE.Group();
  body.position.set(0, 0.82, 0);
  body.add(createSculptedTorso(0.24, 0.34, 0.2, fur));
  const chest = createSculptedTorso(0.18, 0.26, 0.14, skin, undefined, false);
  chest.position.set(0, -0.02, 0.09);
  body.add(chest);

  // Head attached to body
  const head = new THREE.Group();
  head.position.set(0, 0.44, 0.04);
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.12, 0.16, 12),
    makePBR({ color: fur, roughness: 0.75 }),
  );
  neck.position.y = -0.1;
  head.add(neck);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 20, 16),
    makePBR({ color: fur, roughness: 0.75 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const faceMask = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 14),
    makePBR({ color: skin, roughness: 0.62 }),
  );
  faceMask.scale.set(1, 0.9, 0.7);
  faceMask.position.set(0, -0.02, 0.11);
  head.add(faceMask);

  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 14, 12),
    makePBR({ color: skin, roughness: 0.6 }),
  );
  muzzle.scale.set(1.1, 0.75, 0.9);
  muzzle.position.set(0, -0.09, 0.19);
  head.add(muzzle);

  head.add(createEyePair(0.08, 0.04, 0.21, 0.042, 0x261a12));

  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: 'round',
      radius: 0.09,
      color: skin,
      innerColor: '#d9a482',
    });
    ear.position.set(side * 0.22, 0.02, 0);
    ear.rotation.y = side * 0.35;
    head.add(ear);
    rig.ears?.push(ear);
  });

  body.add(head);
  rig.head = head;

  // Articulated Arms with elbows, wrists & 5-finger Hands attached directly to body!
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot, handRig } = createAnatomicalLimb({
      upperLength: 0.26,
      lowerLength: 0.24,
      radiusTop: 0.062,
      radiusMid: 0.05,
      radiusBottom: 0.042,
      color: fur,
      footStyle: 'hand',
      footColor: skin,
      isPrimaryTint: true,
      side,
    });
    hipPivot.position.set(side * 0.21, 0.22, 0.02);
    hipPivot.rotation.z = side * 0.14;
    kneePivot.rotation.x = -0.38;
    body.add(hipPivot);
    rig.arms?.push(hipPivot);
    rig.elbows?.push(kneePivot);
    rig.wrists?.push(anklePivot);
    if (handRig) rig.hands?.push(handRig);
  });

  // Articulated Legs with crouched monkey knees & grasping paw-feet attached directly to body!
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.25,
      lowerLength: 0.24,
      radiusTop: 0.072,
      radiusMid: 0.056,
      radiusBottom: 0.046,
      color: fur,
      footStyle: 'paw',
      footColor: skin,
      isPrimaryTint: true,
      isHindLeg: true,
      side,
    });
    hipPivot.position.set(side * 0.13, -0.24, 0);
    hipPivot.rotation.x = -0.22;
    kneePivot.rotation.x = 0.36;
    anklePivot.rotation.x = -0.14;
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Curled prehensile tail attached to body
  const tailPivot = new THREE.Group();
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.05, -0.25),
    new THREE.Vector3(0, 0.32, -0.38),
    new THREE.Vector3(0.06, 0.46, -0.24),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 18, 0.032, 8, false),
    makePBR({ color: fur, roughness: 0.75 }),
  );
  tailMesh.userData.isPrimaryTint = true;
  tailPivot.add(tailMesh);
  tailPivot.position.set(0, -0.2, -0.18);
  body.add(tailPivot);
  rig.tail = tailPivot;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}
