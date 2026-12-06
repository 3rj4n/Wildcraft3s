import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getTurtleShellTexture } from '../../engine/textures';
import {
  attachRig,
  createAnatomicalLimb,
  createCurvedHorn,
  createCurvedTail,
  createEyePair,
  createSculptedEar,
  createSculptedTorso,
  FootStyle,
  RigHandles,
} from '../rigHelpers';
import { AnimalZooSpec, EXTRA_ANIMAL_SPECS } from './animalRoster';

function buildQuadrupedZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind:
      spec.footStyle === 'elephant_foot'
        ? 'pillar'
        : spec.footStyle === 'webbed'
          ? 'reptile'
          : 'digitigrade',
  };

  const [rx, ry, rz] = spec.bodyScale;
  const legLength = spec.legLength ?? 0.48;
  const legRadius = spec.legRadius ?? 0.08;
  const neckLen = spec.neckLen ?? 0.2;
  const neckAngle = spec.neckAngle ?? -0.4;
  const headRadius = spec.headRadius ?? 0.2;
  const snoutLen = spec.snoutLen ?? 0.16;
  const earShape = spec.earShape ?? 'round';
  const footStyle: FootStyle = spec.footStyle ?? 'paw';
  const tailLen = spec.tailLen ?? 0.45;

  const bodyY = legLength + ry * 0.44;
  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);

  const torso = createSculptedTorso(rx, ry, rz, spec.color, undefined, true);
  body.add(torso);

  const chest = createSculptedTorso(rx * 0.88, ry * 0.86, rz * 0.48, spec.color, undefined, true);
  chest.position.set(0, ry * 0.08, rz * 0.46);
  body.add(chest);

  const belly = createSculptedTorso(
    rx * 0.72,
    ry * 0.5,
    rz * 0.72,
    spec.belly ?? spec.accent,
    undefined,
    false,
  );
  belly.position.set(0, -ry * 0.36, 0);
  body.add(belly);

  // Dorsal/coat details on torso
  if (spec.feature === 'spots') {
    const spotMat = makePBR({ color: spec.accent, roughness: 0.75 });
    const offsets: [number, number, number][] = [
      [rx * 0.78, ry * 0.25, rz * 0.2],
      [-rx * 0.78, ry * 0.22, -rz * 0.15],
      [rx * 0.72, ry * 0.38, -rz * 0.25],
      [-rx * 0.72, ry * 0.34, rz * 0.25],
      [rx * 0.68, ry * 0.48, 0.0],
      [-rx * 0.68, ry * 0.45, -rz * 0.35],
    ];
    offsets.forEach(([sx, sy, sz], i) => {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(rx * (0.16 + (i % 2) * 0.06), 10, 8),
        spotMat,
      );
      sp.scale.set(0.35, 1, 1.15);
      sp.position.set(sx, sy, sz);
      body.add(sp);
    });
  } else if (spec.feature === 'stripes') {
    const stripeMat = makePBR({ color: spec.accent, roughness: 0.76 });
    for (let i = -2; i <= 2; i++) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(rx * 0.92, rx * 0.075, 8, 20),
        stripeMat,
      );
      band.scale.set(1.0, ry / rx, 1.0);
      band.position.set(0, ry * 0.04, i * rz * 0.24);
      body.add(band);
    }
  } else if (spec.feature === 'hump') {
    if (spec.id === 'camel') {
      [-rz * 0.24, rz * 0.22].forEach((hz) => {
        const hump = new THREE.Mesh(
          new THREE.SphereGeometry(rx * 0.56, 14, 12),
          makePBR({ color: spec.color, roughness: 0.8 }),
        );
        hump.scale.set(0.75, 1.15, 0.9);
        hump.position.set(0, ry * 0.88, hz);
        hump.userData.isPrimaryTint = true;
        body.add(hump);
      });
    } else {
      const hump = new THREE.Mesh(
        new THREE.SphereGeometry(rx * 0.62, 16, 14),
        makePBR({ color: spec.color, roughness: 0.8 }),
      );
      hump.scale.set(0.82, 1.1, 1.05);
      hump.position.set(0, ry * 0.82, rz * 0.12);
      hump.userData.isPrimaryTint = true;
      body.add(hump);
    }
  } else if (spec.feature === 'spines') {
    const quillMat = makeGlossy(spec.accent, 0.35, 0.05);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const z = -rz * 0.4 + (i % 4) * (rz * 0.24);
      const q = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.18, 6), quillMat);
      q.position.set(Math.sin(a) * rx * 0.72, ry * 0.65 + Math.cos(a) * 0.05, z);
      q.rotation.set(-0.4, 0, -Math.sin(a) * 0.7);
      body.add(q);
    }
  } else if (spec.feature === 'shell') {
    const armorMat = makePBR({ color: spec.accent, roughness: 0.52, metalness: 0.1 });
    for (let i = -2; i <= 2; i++) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(rx * 1.04, rx * 1.04, rz * 0.16, 16, 1, false, -Math.PI * 0.5, Math.PI),
        armorMat,
      );
      plate.rotation.x = Math.PI / 2;
      plate.rotation.z = -Math.PI / 2;
      plate.position.set(0, ry * 0.14, i * rz * 0.24);
      body.add(plate);
    }
  }

  // Neck + Head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, ry * 0.28, rz * 0.62);
  neckPivot.rotation.x = neckAngle;

  const neckBase = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 0.76, 14, 12),
    makePBR({ color: spec.color, roughness: 0.72 }),
  );
  neckBase.userData.isPrimaryTint = true;
  neckPivot.add(neckBase);

  const neckCol = new THREE.Mesh(
    new THREE.CylinderGeometry(headRadius * 0.64, headRadius * 0.84, neckLen, 14),
    makePBR({ color: spec.color, roughness: 0.72 }),
  );
  neckCol.position.set(0, neckLen * 0.45, 0);
  neckCol.userData.isPrimaryTint = true;
  neckPivot.add(neckCol);

  if (spec.feature === 'collar') {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(headRadius * 0.72, headRadius * 0.16, 10, 20),
      makeGlossy(spec.accent, 0.35, 0.2),
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, neckLen * 0.35, 0);
    neckPivot.add(collar);
  }

  const head = new THREE.Group();
  head.position.set(0, neckLen * 0.92, headRadius * 0.12);
  head.rotation.x = -neckAngle * 0.82;

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 18, 16),
    makePBR({ color: spec.color, roughness: 0.7 }),
  );
  skull.scale.set(0.95, 0.92, 1.12);
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  // Mane
  if (spec.feature === 'mane') {
    const maneMat = makePBR({ color: spec.accent, roughness: 0.85 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tuff = new THREE.Mesh(new THREE.SphereGeometry(headRadius * 0.46, 10, 8), maneMat);
      tuff.position.set(
        Math.cos(a) * headRadius * 0.88,
        Math.sin(a) * headRadius * 0.88,
        -headRadius * 0.08,
      );
      head.add(tuff);
    }
  }

  // Snout / Muzzle
  const snout = new THREE.Mesh(
    new THREE.CylinderGeometry(headRadius * 0.42, headRadius * 0.56, snoutLen, 14),
    makePBR({ color: spec.belly ?? spec.color, roughness: 0.72 }),
  );
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -headRadius * 0.16, headRadius * 0.82 + snoutLen * 0.32);
  head.add(snout);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 0.22, 12, 10),
    makeGlossy('#18181b', 0.18, 0.05),
  );
  nose.scale.set(1.15, 0.8, 0.8);
  nose.position.set(0, -headRadius * 0.08, headRadius * 0.82 + snoutLen * 0.76);
  head.add(nose);

  head.add(
    createEyePair(
      headRadius * 0.48,
      headRadius * 0.16,
      headRadius * 0.76,
      headRadius * 0.2,
      0x1e1b18,
    ),
  );

  // Ears
  const earScale = spec.feature === 'big_ears' ? 1.55 : 1.0;
  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: earShape,
      radius: headRadius * 0.42 * earScale,
      color: spec.color,
      innerColor: spec.accent,
      isPrimaryTint: true,
    });
    ear.position.set(side * headRadius * 0.72, headRadius * 0.68, -headRadius * 0.12);
    ear.rotation.z = -side * (earShape === 'floppy' ? 0.22 : 0.36);
    if (spec.feature === 'tufted_ears') {
      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(headRadius * 0.1, headRadius * 0.45, 6),
        makePBR({ color: spec.accent, roughness: 0.75 }),
      );
      tuft.position.y = headRadius * 0.9;
      ear.add(tuft);
    }
    head.add(ear);
    rig.ears?.push(ear);
  });

  // Horns / Antlers / Tusks / Rhino Horn
  if (spec.feature === 'horns') {
    [-1, 1].forEach((side) => {
      const h = createCurvedHorn(side as -1 | 1, headRadius * 3.8, spec.accent, '#18181b');
      h.position.set(side * headRadius * 0.45, headRadius * 0.76, -0.02);
      head.add(h);
    });
  } else if (spec.feature === 'ram_horns') {
    [-1, 1].forEach((side) => {
      const coil = new THREE.Mesh(
        new THREE.TorusGeometry(headRadius * 0.56, headRadius * 0.18, 10, 20, Math.PI * 1.45),
        makeGlossy(spec.accent, 0.35, 0.08),
      );
      coil.position.set(side * headRadius * 0.72, headRadius * 0.32, 0.02);
      coil.rotation.y = (side * Math.PI) / 2;
      head.add(coil);
    });
  } else if (spec.feature === 'antlers') {
    const antlerMat = makePBR({ color: '#d6bfa3', roughness: 0.62 });
    [-1, 1].forEach((side) => {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(headRadius * 0.08, headRadius * 0.11, headRadius * 1.8, 8),
        antlerMat,
      );
      beam.position.set(side * headRadius * 0.56, headRadius * 1.25, -0.02);
      beam.rotation.z = -side * 0.48;
      head.add(beam);
      const tine1 = new THREE.Mesh(
        new THREE.ConeGeometry(headRadius * 0.07, headRadius * 0.9, 6),
        antlerMat,
      );
      tine1.position.set(side * headRadius * 0.95, headRadius * 1.55, 0.14);
      tine1.rotation.set(0.45, 0, -side * 0.25);
      const tine2 = new THREE.Mesh(
        new THREE.ConeGeometry(headRadius * 0.06, headRadius * 0.75, 6),
        antlerMat,
      );
      tine2.position.set(side * headRadius * 0.85, headRadius * 1.8, -0.08);
      tine2.rotation.set(-0.25, 0, -side * 0.2);
      head.add(tine1, tine2);
    });
  } else if (spec.feature === 'rhino_horn') {
    const bigHorn = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius * 0.26, headRadius * 1.35, 12),
      makeGlossy(spec.accent, 0.32, 0.08),
    );
    bigHorn.position.set(0, headRadius * 0.45, headRadius * 1.45);
    bigHorn.rotation.x = 0.28;
    const smallHorn = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius * 0.18, headRadius * 0.7, 10),
      makeGlossy(spec.accent, 0.35, 0.08),
    );
    smallHorn.position.set(0, headRadius * 0.42, headRadius * 0.95);
    head.add(bigHorn, smallHorn);
  } else if (spec.feature === 'tusks') {
    [-1, 1].forEach((side) => {
      const tusk = new THREE.Mesh(
        new THREE.ConeGeometry(headRadius * 0.12, headRadius * 0.85, 8),
        makeGlossy('#fef9ef', 0.2, 0.05),
      );
      tusk.position.set(side * headRadius * 0.44, -headRadius * 0.14, headRadius * 1.25);
      tusk.rotation.set(0.65, 0, -side * 0.35);
      head.add(tusk);
    });
  }

  neckPivot.add(head);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = head;

  // Tail
  const tail = createCurvedTail(
    tailLen,
    rx * 0.14,
    spec.color,
    spec.accent,
    spec.feature === 'fluffy_tail' || spec.feature === 'mane',
  );
  tail.position.set(0, ry * 0.25, -rz * 0.85);
  body.add(tail);
  rig.tail = tail;

  // 4 Articulated Limbs
  const limbPos: [number, number, boolean][] = [
    [-rx * 0.62, rz * 0.5, false],
    [rx * 0.62, rz * 0.5, false],
    [-rx * 0.62, -rz * 0.52, true],
    [rx * 0.62, -rz * 0.52, true],
  ];
  limbPos.forEach(([lx, lz, isHind]) => {
    const side: -1 | 1 = lx < 0 ? -1 : 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLength * 0.52,
      lowerLength: legLength * 0.48,
      radiusTop: legRadius,
      radiusMid: legRadius * 0.78,
      radiusBottom: legRadius * 0.65,
      color: spec.color,
      footStyle,
      footColor: spec.color,
      footAccent: spec.accent,
      isPrimaryTint: true,
      isHindLeg: isHind,
      side,
    });
    hipPivot.position.set(lx, -ry * 0.36, lz);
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

function buildPrimateZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    arms: [],
    elbows: [],
    wrists: [],
    ears: [],
    legKind: 'human',
  };

  const [rx, ry, rz] = spec.bodyScale;
  const legLen = spec.legLength ?? 0.36;
  const legRadius = spec.legRadius ?? 0.068;
  const headRadius = spec.headRadius ?? 0.18;

  const body = new THREE.Group();
  body.position.set(0, legLen + ry * 0.72, 0);

  const torso = createSculptedTorso(rx, ry, rz, spec.color, undefined, true);
  body.add(torso);

  const chest = createSculptedTorso(
    rx * 0.76,
    ry * 0.72,
    rz * 0.72,
    spec.belly ?? spec.accent,
    undefined,
    false,
  );
  chest.position.set(0, -ry * 0.05, rz * 0.34);
  body.add(chest);

  if (spec.feature === 'pouch') {
    const pouch = new THREE.Mesh(
      new THREE.SphereGeometry(rx * 0.62, 12, 10),
      makePBR({ color: spec.belly ?? spec.accent, roughness: 0.78 }),
    );
    pouch.scale.set(1, 0.9, 0.6);
    pouch.position.set(0, -ry * 0.4, rz * 0.65);
    body.add(pouch);
  }

  const head = new THREE.Group();
  head.position.set(0, ry + headRadius * 0.8, 0.04);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 18, 16),
    makePBR({ color: spec.color, roughness: 0.7 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const faceMask = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 0.76, 14, 12),
    makePBR({ color: spec.accent, roughness: 0.68 }),
  );
  faceMask.scale.set(0.92, 0.85, 0.52);
  faceMask.position.set(0, -headRadius * 0.08, headRadius * 0.66);
  head.add(faceMask);

  head.add(
    createEyePair(
      headRadius * 0.38,
      headRadius * 0.14,
      headRadius * 0.84,
      headRadius * 0.19,
      0x1e1b18,
    ),
  );

  const earScale = spec.feature === 'big_ears' ? 1.45 : 1;
  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: spec.earShape ?? 'round',
      radius: headRadius * 0.38 * earScale,
      color: spec.accent,
      innerColor: '#f3c2aa',
    });
    ear.position.set(side * headRadius * 0.92, headRadius * 0.2, 0);
    ear.rotation.y = side * 0.25;
    head.add(ear);
    rig.ears?.push(ear);
  });

  body.add(head);
  rig.head = head;

  if (spec.tailLen) {
    const tail = createCurvedTail(spec.tailLen, legRadius * 0.75, spec.color, spec.accent);
    tail.position.set(0, -ry * 0.55, -rz * 0.75);
    body.add(tail);
    rig.tail = tail;
  }

  // Arms
  [-1, 1].forEach((side) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.54,
      lowerLength: legLen * 0.5,
      radiusTop: legRadius * 0.85,
      radiusMid: legRadius * 0.7,
      radiusBottom: legRadius * 0.58,
      color: spec.color,
      footStyle: 'hand',
      footColor: spec.accent,
      isPrimaryTint: true,
      side: side as -1 | 1,
    });
    hipPivot.position.set(side * (rx + legRadius * 0.45), ry * 0.68, 0);
    hipPivot.rotation.z = side * 0.14;
    body.add(hipPivot);
    rig.arms?.push(hipPivot);
    rig.elbows?.push(kneePivot);
    rig.wrists?.push(anklePivot);
  });

  // Legs
  [-1, 1].forEach((side) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.52,
      lowerLength: legLen * 0.48,
      radiusTop: legRadius,
      radiusMid: legRadius * 0.8,
      radiusBottom: legRadius * 0.68,
      color: spec.color,
      footStyle: spec.id === 'kangaroo' || spec.id === 'wallaby' || spec.id === 'jerboa' ? 'paw' : 'hand',
      footColor: spec.accent,
      isPrimaryTint: true,
      isHindLeg: true,
      side: side as -1 | 1,
    });
    hipPivot.position.set(side * rx * 0.52, -ry * 0.72, 0);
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

function buildBirdZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    wings: [],
    wingElbows: [],
    legKind: 'bird',
  };

  const [bx, by, bz] = spec.bodyScale;
  const legLen = spec.legLength ?? 0.24;
  const headRadius = spec.headRadius ?? 0.11;
  const wingSpan = spec.wingSpan ?? 0.6;

  const body = new THREE.Group();
  body.position.set(0, legLen + by * 0.68, 0);

  const torso = createSculptedTorso(bx, by, bz, spec.color, undefined, true);
  body.add(torso);

  const belly = createSculptedTorso(
    bx * 0.78,
    by * 0.76,
    bz * 0.7,
    spec.belly ?? spec.accent,
    undefined,
    false,
  );
  belly.position.set(0, -by * 0.08, bz * 0.28);
  body.add(belly);

  // Neck + Head
  const neckH = spec.feature === 'long_neck' ? by * 2.2 : by * 0.55;
  const head = new THREE.Group();
  head.position.set(0, by * 0.65 + neckH, bz * 0.44);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(headRadius * 0.42, headRadius * 0.65, neckH + 0.08, 12),
    makePBR({ color: spec.color, roughness: 0.68 }),
  );
  neck.position.set(0, -neckH * 0.5, -0.03);
  neck.userData.isPrimaryTint = true;
  head.add(neck);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 16, 14),
    makePBR({ color: spec.color, roughness: 0.68 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  head.add(
    createEyePair(
      headRadius * 0.48,
      headRadius * 0.15,
      headRadius * 0.78,
      headRadius * 0.2,
      0x18181b,
    ),
  );

  // Beak
  const beakMat = makeGlossy(spec.accent, 0.28, 0.08);
  if (spec.feature === 'long_beak') {
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius * 0.45, headRadius * 2.4, 10),
      beakMat,
    );
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.01, headRadius + headRadius * 1.0);
    head.add(beak);
  } else if (spec.feature === 'hooked_beak') {
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius * 0.38, headRadius * 1.25, 10),
      beakMat,
    );
    beak.rotation.x = Math.PI / 2 + 0.38;
    beak.position.set(0, -0.02, headRadius + headRadius * 0.45);
    head.add(beak);
  } else {
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius * 0.34, headRadius * 1.1, 10),
      beakMat,
    );
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.01, headRadius + headRadius * 0.45);
    head.add(beak);
  }

  if (spec.feature === 'crest') {
    const crest = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius * 0.36, headRadius * 1.15, 8),
      makePBR({ color: spec.accent, roughness: 0.58 }),
    );
    crest.rotation.x = -0.35;
    crest.position.set(0, headRadius * 1.1, -0.02);
    head.add(crest);
  }

  body.add(head);
  rig.head = head;

  // Articulated 2-segment wings
  [-1, 1].forEach((side) => {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * bx * 0.78, by * 0.16, 0.02);
    const innerSpan = wingSpan * 0.46;
    const outerSpan = wingSpan * 0.54;

    const innerWing = new THREE.Mesh(
      new THREE.SphereGeometry(innerSpan * 0.55, 12, 10),
      makePBR({ color: spec.color, roughness: 0.7 }),
    );
    innerWing.scale.set(1, 0.2, 0.52);
    innerWing.position.x = side * innerSpan * 0.46;
    innerWing.userData.isPrimaryTint = true;
    wingPivot.add(innerWing);

    const wingElbow = new THREE.Group();
    wingElbow.position.x = side * innerSpan * 0.92;
    const outerWing = new THREE.Mesh(
      new THREE.SphereGeometry(outerSpan * 0.54, 12, 10),
      makePBR({ color: spec.accent, roughness: 0.68 }),
    );
    outerWing.scale.set(1, 0.15, 0.44);
    outerWing.position.x = side * outerSpan * 0.48;
    wingElbow.add(outerWing);

    wingPivot.add(wingElbow);
    body.add(wingPivot);
    rig.wings?.push(wingPivot);
    rig.wingElbows?.push(wingElbow);
  });

  // Tail / Peacock Fan
  if (spec.feature === 'peacock_fan') {
    const fan = new THREE.Group();
    fan.position.set(0, by * 0.2, -bz * 0.95);
    for (let i = -3; i <= 3; i++) {
      const feather = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.75, 8),
        makeGlossy(i % 2 === 0 ? '#10b981' : '#0284c7', 0.25, 0.25),
      );
      feather.scale.set(1, 1, 0.15);
      feather.rotation.set(-0.45, 0, i * 0.24);
      feather.position.set(Math.sin(i * 0.24) * 0.34, Math.cos(i * 0.24) * 0.36, -0.1);
      const eyeSpot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        makeGlossy('#facc15', 0.2, 0.4),
      );
      eyeSpot.position.set(Math.sin(i * 0.24) * 0.52, Math.cos(i * 0.24) * 0.58, -0.18);
      fan.add(feather, eyeSpot);
    }
    body.add(fan);
    rig.tail = fan;
  } else {
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(bx * 0.45, bz * 0.85, 8),
      makePBR({ color: spec.accent, roughness: 0.7 }),
    );
    tail.rotation.x = -Math.PI / 2 - 0.18;
    tail.scale.set(1, 1, 0.25);
    tail.position.set(0, 0.04, -bz * 1.05);
    body.add(tail);
    rig.tail = tail;
  }

  // Legs
  [-1, 1].forEach((side) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.46,
      lowerLength: legLen * 0.54,
      radiusTop: 0.042,
      radiusMid: 0.03,
      radiusBottom: 0.025,
      color: spec.accent,
      footStyle: spec.footStyle ?? 'talon',
      footColor: '#ea580c',
      side: side as -1 | 1,
    });
    hipPivot.position.set(side * bx * 0.5, -by * 0.65, 0);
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

function buildMarineFishZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { wings: [] };
  const [rx, ry, rz] = spec.bodyScale;
  const snoutLen = spec.snoutLen ?? 0.1;

  const body = new THREE.Group();
  body.position.set(0, Math.max(0.45, ry * 1.4), 0);

  const torso = createSculptedTorso(rx, ry, rz, spec.color, undefined, true);
  body.add(torso);

  const belly = createSculptedTorso(
    rx * 0.78,
    ry * 0.56,
    rz * 0.76,
    spec.belly ?? spec.accent,
    undefined,
    false,
  );
  belly.position.set(0, -ry * 0.34, 0);
  body.add(belly);

  if (snoutLen > 0.06) {
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(rx * 0.34, snoutLen, 12),
      makeGlossy(spec.color, 0.25, 0.08),
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -ry * 0.05, rz + snoutLen * 0.32);
    body.add(nose);
  }

  if (spec.feature === 'hammerhead') {
    const hammer = new THREE.Mesh(
      new THREE.BoxGeometry(rx * 2.6, ry * 0.32, rx * 0.58),
      makePBR({ color: spec.color, roughness: 0.45 }),
    );
    hammer.position.set(0, 0.04, rz * 0.92);
    hammer.userData.isPrimaryTint = true;
    body.add(hammer);
    body.add(createEyePair(rx * 1.2, 0.04, rz * 1.0, 0.036, 0x18181b));
  } else {
    body.add(createEyePair(rx * 0.65, ry * 0.2, rz * 0.68, Math.min(0.05, rx * 0.18), 0x18181b));
  }

  if (spec.feature === 'narwhal_tusk') {
    const tusk = new THREE.Mesh(
      new THREE.ConeGeometry(0.035, 0.9, 10),
      makeGlossy('#fef3c7', 0.18, 0.15),
    );
    tusk.rotation.x = Math.PI / 2;
    tusk.position.set(0, 0.02, rz + 0.42);
    body.add(tusk);
  }

  if (spec.feature === 'dorsal_fin' || spec.feature === 'hammerhead') {
    const dorsal = new THREE.Mesh(
      new THREE.ConeGeometry(rx * 0.35, ry * 1.05, 8),
      makePBR({ color: spec.color, roughness: 0.4 }),
    );
    dorsal.rotation.x = -0.38;
    dorsal.scale.set(0.28, 1, 1.35);
    dorsal.position.set(0, ry * 0.95, -rz * 0.05);
    dorsal.userData.isPrimaryTint = true;
    body.add(dorsal);
  }

  if (spec.feature === 'stripes') {
    for (let i = -1; i <= 1; i++) {
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(rx * 1.02, rx * 1.02, rz * 0.16, 16),
        makePBR({ color: spec.accent, roughness: 0.35 }),
      );
      band.rotation.x = Math.PI / 2;
      band.scale.set(1, ry / rx, 1);
      band.position.z = i * rz * 0.42;
      body.add(band);
    }
  } else if (spec.feature === 'spines') {
    const spMat = makePBR({ color: spec.accent, roughness: 0.5 });
    for (let i = 0; i < 12; i++) {
      const phi = (i / 12) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 6), spMat);
      spike.position.set(Math.cos(phi) * rx * 0.96, Math.sin(phi) * ry * 0.96, (i % 3 - 1) * 0.08);
      spike.rotation.z = phi - Math.PI / 2;
      body.add(spike);
    }
  }

  // Pectoral Fins
  [-1, 1].forEach((side) => {
    const finSize = spec.feature === 'ray_wings' ? rx * 0.72 : rx * 0.55;
    const fin = new THREE.Mesh(
      new THREE.ConeGeometry(finSize, rz * 0.55, 8),
      makePBR({ color: spec.accent, roughness: 0.4 }),
    );
    fin.rotation.z = side * 1.25;
    fin.scale.set(1, 1, 0.25);
    fin.position.set(side * rx * 0.85, -ry * 0.14, rz * 0.18);
    body.add(fin);
    rig.wings?.push(fin);
  });

  // Tail fluke
  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(ry * 0.95, rz * 0.48, 8),
    makePBR({ color: spec.color, roughness: 0.4 }),
  );
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(spec.id.includes('whale') || spec.id === 'dolphin' || spec.id === 'orca' ? 1.5 : 0.25, 1, 0.4);
  tail.position.set(0, 0, -rz * 1.05);
  tail.userData.isPrimaryTint = true;
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

function buildMarineCephalopodZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { segments: [] };
  const [rx, ry, rz] = spec.bodyScale;

  const body = new THREE.Group();
  body.position.set(0, 0.65, 0);

  const mantle = new THREE.Mesh(
    new THREE.SphereGeometry(rx, 18, 16),
    makePBR({
      color: spec.color,
      roughness: spec.id === 'jellyfish' ? 0.15 : 0.42,
      transparent: spec.id === 'jellyfish',
      opacity: spec.id === 'jellyfish' ? 0.82 : 1,
    }),
  );
  mantle.scale.set(1, ry / rx, rz / rx);
  mantle.position.y = ry * 0.5;
  mantle.userData.isPrimaryTint = true;
  body.add(mantle);

  body.add(createEyePair(rx * 0.45, ry * 0.2, rz * 0.82, 0.042, 0x18181b));

  const count = spec.id === 'seahorse' ? 1 : 8;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.42, 4, 8),
      makePBR({ color: spec.accent, roughness: 0.48 }),
    );
    arm.position.set(Math.cos(a) * rx * 0.62, -0.22, Math.sin(a) * rz * 0.62);
    arm.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    body.add(arm);
    rig.segments?.push(arm);
  }

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

function buildMarineCrustaceanZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { legs: [], arms: [], legKind: 'reptile' };
  const [rx, ry, rz] = spec.bodyScale;

  const body = new THREE.Group();
  body.position.set(0, 0.22, 0);

  if (spec.id === 'starfish') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.42, 8),
        makePBR({ color: spec.color, roughness: 0.58 }),
      );
      arm.rotation.x = Math.PI / 2;
      arm.rotation.z = -a;
      arm.scale.set(1, 1, 0.42);
      arm.position.set(Math.sin(a) * 0.18, 0.02, Math.cos(a) * 0.18);
      arm.userData.isPrimaryTint = true;
      body.add(arm);
    }
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 10),
      makePBR({ color: spec.accent, roughness: 0.55 }),
    );
    center.scale.set(1, 0.55, 1);
    body.add(center);
  } else {
    const carapace = createSculptedTorso(rx, ry, rz, spec.color, undefined, true);
    body.add(carapace);

    if (spec.feature === 'shell') {
      const spiral = new THREE.Mesh(
        new THREE.ConeGeometry(rx * 0.9, rx * 1.6, 12),
        makePBR({ color: spec.accent, roughness: 0.62 }),
      );
      spiral.rotation.x = -0.65;
      spiral.position.set(0, ry * 0.9, -rz * 0.35);
      body.add(spiral);
    }

    body.add(createEyePair(rx * 0.35, ry * 0.65, rz * 0.78, 0.03, 0x18181b));

    // Claws / Pincers
    [-1, 1].forEach((side) => {
      const claw = new THREE.Group();
      claw.position.set(side * rx * 0.9, 0.02, rz * 0.65);
      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.028, 0.24, 8),
        makePBR({ color: spec.color, roughness: 0.45 }),
      );
      arm.rotation.x = Math.PI / 2;
      arm.rotation.z = -side * 0.45;
      const pincer = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 8),
        makeGlossy(spec.accent, 0.25, 0.1),
      );
      pincer.scale.set(0.85, 0.65, 1.4);
      pincer.position.set(side * 0.08, 0, 0.16);
      claw.add(arm, pincer);
      body.add(claw);
      rig.arms?.push(claw);
    });

    // 6 Walking legs
    [-1, 1].forEach((side) => {
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.02, 0.18, 4, 6),
          makePBR({ color: spec.color, roughness: 0.5 }),
        );
        leg.position.set(side * (rx * 0.85 + 0.06), -0.06, -rz * 0.35 + i * rz * 0.35);
        leg.rotation.z = side * 0.8;
        body.add(leg);
        rig.legs?.push(leg);
      }
    });
  }

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

function buildReptileLizardZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'reptile',
  };

  const [rx, ry, rz] = spec.bodyScale;
  const legLength = spec.legLength ?? 0.2;
  const headRadius = spec.headRadius ?? 0.14;

  const body = new THREE.Group();
  body.position.set(0, legLength * 0.8 + ry, 0);

  const torso = createSculptedTorso(rx, ry, rz, spec.color, undefined, true);
  body.add(torso);

  const belly = createSculptedTorso(
    rx * 0.78,
    ry * 0.55,
    rz * 0.82,
    spec.belly ?? spec.accent,
    undefined,
    false,
  );
  belly.position.set(0, -ry * 0.42, 0);
  body.add(belly);

  if (spec.feature === 'spines' || spec.feature === 'crest') {
    const spMat = makePBR({ color: spec.accent, roughness: 0.55 });
    for (let i = 0; i < 6; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 6), spMat);
      spike.position.set(0, ry + 0.04, rz * 0.5 - i * rz * 0.22);
      body.add(spike);
    }
  }

  const head = new THREE.Group();
  head.position.set(0, ry * 0.35, rz + headRadius * 0.5);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 16, 14),
    makePBR({ color: spec.color, roughness: 0.6 }),
  );
  skull.scale.set(1.05, 0.82, 1.32);
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  if (spec.feature === 'frill') {
    const frill = new THREE.Mesh(
      new THREE.CylinderGeometry(headRadius * 1.9, headRadius * 1.9, 0.03, 18),
      makePBR({ color: spec.accent, roughness: 0.5 }),
    );
    frill.rotation.x = Math.PI / 2;
    frill.position.set(0, 0.02, -headRadius * 0.3);
    head.add(frill);
  } else if (spec.feature === 'gills') {
    [-1, 1].forEach((side) => {
      for (let g = 0; g < 3; g++) {
        const gill = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.014, 0.09, 4, 6),
          makePBR({ color: spec.accent, roughness: 0.5 }),
        );
        gill.position.set(side * (headRadius + 0.04), -0.02 + g * 0.035, -0.04);
        gill.rotation.z = side * (1.2 - g * 0.25);
        head.add(gill);
      }
    });
  }

  head.add(
    createEyePair(
      headRadius * 0.54,
      headRadius * 0.3,
      headRadius * 0.65,
      headRadius * 0.24,
      spec.id.includes('frog') ? 0xdc2626 : 0x18181b,
    ),
  );
  body.add(head);
  rig.head = head;

  // Tail (omitted on short-tailed frogs/toads)
  if (!spec.id.includes('frog') && spec.id !== 'toad') {
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(rx * 0.56, rz * 1.35, 10),
      makePBR({ color: spec.color, roughness: 0.65 }),
    );
    tail.rotation.x = -Math.PI / 2;
    tail.position.set(0, -0.02, -rz * 1.45);
    tail.userData.isPrimaryTint = true;
    body.add(tail);
    rig.tail = tail;
  }

  [
    [-rx * 0.85, rz * 0.45, false],
    [rx * 0.85, rz * 0.45, false],
    [-rx * 0.85, -rz * 0.45, true],
    [rx * 0.85, -rz * 0.45, true],
  ].forEach(([lx, lz, isHind]) => {
    const side: -1 | 1 = (lx as number) < 0 ? -1 : 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLength * 0.52,
      lowerLength: legLength * 0.48,
      radiusTop: 0.05,
      radiusMid: 0.04,
      radiusBottom: 0.032,
      color: spec.color,
      footStyle: spec.id.includes('frog') ? 'webbed' : 'paw',
      footColor: spec.color,
      footAccent: spec.accent,
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side,
    });
    hipPivot.position.set(lx as number, -ry * 0.25, lz as number);
    hipPivot.rotation.z = side * 0.44;
    kneePivot.rotation.z = -side * 0.42;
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

function buildReptileSnakeZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { segments: [] };
  const [rx] = spec.bodyScale;

  for (let i = 0; i < 10; i++) {
    const r = rx * (1 - i * 0.072);
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(r, 14, 12),
      makePBR({ color: i % 2 === 0 ? spec.color : spec.accent, roughness: 0.48 }),
    );
    seg.scale.set(1, 0.85, 1.35);
    seg.position.set(Math.sin(i * 0.68) * 0.16, r * 0.85, 0.46 - i * 0.16);
    if (i % 2 === 0) seg.userData.isPrimaryTint = true;
    root.add(seg);
    rig.segments?.push(seg);
  }

  const head = new THREE.Group();
  head.position.set(0, spec.feature === 'cobra_hood' ? 0.36 : 0.14, 0.62);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(rx * 1.15, 16, 14),
    makePBR({ color: spec.color, roughness: 0.48 }),
  );
  skull.scale.set(1.15, 0.72, 1.38);
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  if (spec.feature === 'cobra_hood') {
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(rx * 2.1, 14, 12),
      makePBR({ color: spec.color, roughness: 0.52 }),
    );
    hood.scale.set(1.25, 1.5, 0.25);
    hood.position.set(0, -0.06, -0.08);
    head.add(hood);
  }

  const tongue = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.01, 0.16),
    makePBR({ color: '#ef4444', roughness: 0.4 }),
  );
  tongue.position.set(0, -0.02, 0.24);
  head.add(tongue);
  head.add(createEyePair(rx * 0.58, 0.04, 0.12, 0.032, 0xd97706));
  root.add(head);
  rig.head = head;

  attachRig(root, rig);
  return root;
}

function buildReptileTurtleZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { legs: [], knees: [], ankles: [], legKind: 'reptile' };
  const [rx, ry, rz] = spec.bodyScale;

  const body = new THREE.Group();
  body.position.set(0, 0.24, 0);

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(rx, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    makePBR({
      color: spec.id === 'sea_turtle' ? spec.color : '#ffffff',
      map: spec.id === 'sea_turtle' ? undefined : getTurtleShellTexture(),
      roughness: 0.58,
    }),
  );
  shell.scale.set(1, (ry * 2) / rx, rz / rx);
  if (spec.id === 'sea_turtle') shell.userData.isPrimaryTint = true;
  body.add(shell);

  const plastron = new THREE.Mesh(
    new THREE.CylinderGeometry(rx * 0.9, rx * 0.85, 0.08, 16),
    makePBR({ color: spec.belly ?? '#c4a668', roughness: 0.72 }),
  );
  plastron.scale.set(1, 1, rz / rx);
  body.add(plastron);

  const head = new THREE.Group();
  head.position.set(0, 0.05, rz + 0.12);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 12),
    makePBR({ color: spec.color, roughness: 0.68 }),
  );
  skull.scale.set(0.95, 0.85, 1.2);
  skull.userData.isPrimaryTint = true;
  head.add(skull);
  head.add(createEyePair(0.08, 0.04, 0.11, 0.03, 0x18181b));
  body.add(head);
  rig.head = head;

  [
    [-rx * 0.7, rz * 0.45, false],
    [rx * 0.7, rz * 0.45, false],
    [-rx * 0.7, -rz * 0.45, true],
    [rx * 0.7, -rz * 0.45, true],
  ].forEach(([lx, lz, isHind]) => {
    const side: -1 | 1 = (lx as number) < 0 ? -1 : 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.12,
      lowerLength: 0.12,
      radiusTop: 0.072,
      radiusMid: 0.06,
      radiusBottom: 0.05,
      color: spec.color,
      footStyle: spec.feature === 'ray_wings' ? 'webbed' : 'paw',
      footColor: spec.color,
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side,
    });
    hipPivot.position.set(lx as number, -0.02, lz as number);
    hipPivot.rotation.z = side * 0.42;
    kneePivot.rotation.z = -side * 0.4;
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

function buildInsectWingedZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { wings: [] };
  const [rx, ry, rz] = spec.bodyScale;

  const body = new THREE.Group();
  body.position.set(0, 1.15, 0);

  const abdomen = new THREE.Mesh(
    new THREE.SphereGeometry(rx, 16, 14),
    makePBR({ color: spec.color, roughness: 0.42 }),
  );
  abdomen.scale.set(1, ry / rx, rz / rx);
  abdomen.userData.isPrimaryTint = true;
  body.add(abdomen);

  if (spec.feature === 'stripes') {
    const stripeMat = makePBR({ color: spec.accent, roughness: 0.5 });
    for (let i = -1; i <= 1; i++) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(rx * 0.96, 0.025, 8, 18),
        stripeMat,
      );
      band.position.z = i * rz * 0.34;
      body.add(band);
    }
  } else if (spec.feature === 'spots') {
    const dotMat = makePBR({ color: spec.accent, roughness: 0.5 });
    [
      [-rx * 0.48, ry * 0.72, 0.04],
      [rx * 0.48, ry * 0.72, 0.04],
      [-rx * 0.4, ry * 0.65, -0.08],
      [rx * 0.4, ry * 0.65, -0.08],
    ].forEach(([dx, dy, dz]) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), dotMat);
      dot.position.set(dx, dy, dz);
      body.add(dot);
    });
  } else if (spec.feature === 'stinger') {
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(rx * 0.75, 12, 10),
      makePBR({
        color: spec.accent,
        emissive: spec.accent,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    lantern.position.set(0, -0.01, -rz * 0.85);
    body.add(lantern);
  }

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(rx * 0.65, 12, 10),
    makePBR({ color: spec.accent, roughness: 0.5 }),
  );
  head.position.set(0, 0.02, rz + rx * 0.35);
  body.add(head);
  head.add(createEyePair(rx * 0.32, 0.02, rx * 0.52, 0.026, 0x09090b));

  // Translucent fluttering wings
  const wingMat = makePBR({
    color: '#e0f2fe',
    roughness: 0.15,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  });
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * rx * 0.6, ry * 0.75, 0.04);
    const wing = new THREE.Mesh(new THREE.CircleGeometry(rz * 1.15, 14), wingMat);
    wing.rotation.x = -Math.PI / 2;
    wing.scale.set(1.2, 0.52, 1);
    wing.position.x = side * rz * 0.75;
    pivot.add(wing);
    body.add(pivot);
    rig.wings?.push(pivot);
  });

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

function buildInsectCrawlerZoo(spec: AnimalZooSpec): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { legs: [], arms: [], legKind: 'reptile' };
  const [rx, ry, rz] = spec.bodyScale;

  const body = new THREE.Group();
  body.position.set(0, 0.24, 0);

  const thorax = createSculptedTorso(rx, ry, rz, spec.color, undefined, true);
  body.add(thorax);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(rx * 0.68, 12, 10),
    makePBR({ color: spec.accent, roughness: 0.55 }),
  );
  head.position.set(0, 0.02, rz + rx * 0.35);
  body.add(head);
  head.add(createEyePair(rx * 0.35, 0.03, rx * 0.52, 0.026, 0x09090b));

  if (spec.feature === 'antlers' || spec.feature === 'pincers') {
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.035, 0.28, 8),
        makeGlossy(spec.accent, 0.25, 0.2),
      );
      horn.rotation.x = Math.PI / 2;
      horn.rotation.z = -side * 0.24;
      horn.position.set(side * rx * 0.45, 0.02, rz + rx * 0.9);
      body.add(horn);
    });
  } else if (spec.feature === 'stinger') {
    const tail = new THREE.Group();
    tail.position.set(0, ry * 0.35, -rz * 0.85);
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        makePBR({ color: spec.color, roughness: 0.45 }),
      );
      seg.position.set(0, i * 0.09, -0.06 + i * 0.05);
      tail.add(seg);
    }
    const barb = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.1, 8),
      makeGlossy(spec.accent, 0.2, 0.3),
    );
    barb.rotation.x = Math.PI / 2;
    barb.position.set(0, 0.36, 0.14);
    tail.add(barb);
    body.add(tail);
    rig.tail = tail;
  }

  const legCount = spec.id === 'tarantula' || spec.id === 'scorpion' ? 4 : 3;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < legCount; i++) {
      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.02, 0.24, 4, 6),
        makePBR({ color: spec.accent, roughness: 0.65 }),
      );
      leg.position.set(side * (rx * 0.85 + 0.08), -0.08, -rz * 0.45 + i * (rz * 0.3));
      leg.rotation.z = side * 0.78;
      body.add(leg);
      rig.legs?.push(leg);
    }
  });

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function buildZooAnimal(spec: AnimalZooSpec): THREE.Group {
  switch (spec.bodyClass) {
    case 'quadruped':
      return buildQuadrupedZoo(spec);
    case 'primate':
      return buildPrimateZoo(spec);
    case 'bird':
      return buildBirdZoo(spec);
    case 'marine_fish':
      return buildMarineFishZoo(spec);
    case 'marine_cephalopod':
      return buildMarineCephalopodZoo(spec);
    case 'marine_crustacean':
      return buildMarineCrustaceanZoo(spec);
    case 'reptile_lizard':
      return buildReptileLizardZoo(spec);
    case 'reptile_snake':
      return buildReptileSnakeZoo(spec);
    case 'reptile_turtle':
      return buildReptileTurtleZoo(spec);
    case 'insect_winged':
      return buildInsectWingedZoo(spec);
    case 'insect_crawler':
      return buildInsectCrawlerZoo(spec);
  }
}

export const EXTRA_ANIMAL_BUILDERS: Record<string, () => THREE.Group> = Object.fromEntries(
  EXTRA_ANIMAL_SPECS.map((spec) => [spec.id, () => buildZooAnimal(spec)]),
);
