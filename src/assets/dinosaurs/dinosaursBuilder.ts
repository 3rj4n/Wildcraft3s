import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getDinoScalesTexture } from '../../engine/textures';
import {
  attachRig,
  createAnatomicalLimb,
  createCurvedHorn,
  createEyePair,
  RigHandles,
} from '../rigHelpers';

function createToothedJaw(
  width: number,
  length: number,
  upperColor: string,
  lowerColor: string,
  teethCount = 6,
): { upperJaw: THREE.Group; jawPivot: THREE.Group } {
  const upperJaw = new THREE.Group();
  const skinMat = makePBR({ color: upperColor, roughness: 0.7 });
  const toothMat = makeGlossy('#f8f5e8', 0.25, 0.05);

  const upperSnout = new THREE.Mesh(new THREE.SphereGeometry(width, 16, 14), skinMat);
  upperSnout.scale.set(0.9, 0.7, length / width);
  upperSnout.position.set(0, 0.02, length * 0.48);
  upperSnout.userData.isPrimaryTint = true;
  upperJaw.add(upperSnout);

  for (let i = 0; i < teethCount; i++) {
    const z = length * (0.28 + (i / Math.max(1, teethCount - 1)) * 0.62);
    [-1, 1].forEach((side) => {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(width * 0.085, width * 0.28, 6), toothMat);
      tooth.rotation.x = Math.PI;
      tooth.position.set(side * width * 0.56, -width * 0.34, z);
      upperJaw.add(tooth);
    });
  }

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -width * 0.3, length * 0.06);
  const lowerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(width * 0.82, 14, 12),
    makePBR({ color: lowerColor, roughness: 0.72 }),
  );
  lowerMesh.scale.set(0.86, 0.42, (length * 0.92) / (width * 0.82));
  lowerMesh.position.set(0, -width * 0.1, length * 0.42);
  jawPivot.add(lowerMesh);

  for (let i = 0; i < Math.max(3, teethCount - 1); i++) {
    const z = length * (0.32 + (i / Math.max(1, teethCount - 2)) * 0.52);
    [-1, 1].forEach((side) => {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(width * 0.065, width * 0.2, 6), toothMat);
      tooth.position.set(side * width * 0.48, width * 0.08, z);
      jawPivot.add(tooth);
    });
  }

  return { upperJaw, jawPivot };
}

function createTaperingTail(
  points: [number, number, number][],
  baseRadius: number,
  color: string,
  scaleTex?: THREE.Texture,
  clubEnd = false,
  spikes = false,
): THREE.Group {
  const pivot = new THREE.Group();
  const mat = makePBR({ color, map: scaleTex, roughness: 0.72 });
  const boneMat = makeGlossy('#e7dcc4', 0.35, 0.06);

  const joint = new THREE.Mesh(new THREE.SphereGeometry(baseRadius * 0.94, 12, 10), mat);
  joint.userData.isPrimaryTint = true;
  pivot.add(joint);

  for (let i = 0; i < points.length - 1; i++) {
    const a = new THREE.Vector3(...points[i]);
    const b = new THREE.Vector3(...points[i + 1]);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const segLen = a.distanceTo(b);
    const r0 = baseRadius * (1 - (i / points.length) * 0.74);
    const r1 = baseRadius * (1 - ((i + 1) / points.length) * 0.76);

    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, segLen * 1.12, 12), mat);
    seg.position.copy(mid);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    seg.userData.isPrimaryTint = true;
    pivot.add(seg);
  }

  const endPt = points[points.length - 1];
  if (clubEnd) {
    const club = new THREE.Mesh(new THREE.SphereGeometry(baseRadius * 1.15, 14, 12), boneMat);
    club.scale.set(1.35, 0.8, 1.15);
    club.position.set(...endPt);
    pivot.add(club);
  }
  if (spikes) {
    [-1, 1].forEach((side) => {
      [0, 0.18].forEach((dz) => {
        const spk = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 8), boneMat);
        spk.position.set(side * 0.09, endPt[1] + 0.04, endPt[2] + dz);
        spk.rotation.z = -side * 0.85;
        spk.rotation.x = -0.35;
        pivot.add(spk);
      });
    });
  }

  return pivot;
}

// 1. TYRANNOSAURUS REX
export function createTRex(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#4f7a38';
  const bellyColor = '#cbb682';
  const scaleTex = getDinoScalesTexture('#ffffff', '#b8c4ce');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    arms: [],
    elbows: [],
    eyelids: [],
    legKind: 'dino_biped',
  };

  const body = new THREE.Group();
  body.position.set(0, 1.32, 0);

  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.72 });
  const bellyMat = makePBR({ color: bellyColor, roughness: 0.78 });

  // Muscular barrel torso tilted slightly forward
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), skinMat);
  torso.scale.set(0.86, 0.92, 1.38);
  torso.rotation.x = -0.18;
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), skinMat);
  chest.scale.set(0.84, 0.92, 0.95);
  chest.position.set(0, 0.1, 0.42);
  chest.userData.isPrimaryTint = true;
  body.add(chest);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), bellyMat);
  belly.scale.set(0.76, 0.68, 1.35);
  belly.position.set(0, -0.18, 0.08);
  body.add(belly);

  // Subtle dorsal ridge bumps
  for (let i = 0; i < 6; i++) {
    const ridge = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.09, 6),
      makePBR({ color: '#335224', roughness: 0.7 }),
    );
    ridge.position.set(0, 0.4 - i * 0.03, 0.35 - i * 0.18);
    ridge.rotation.x = -0.35;
    body.add(ridge);
  }

  // Thick muscular S-neck + Massive Skull + Toothed Jaw
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.24, 0.56);
  neckPivot.rotation.x = 0.28;

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.3, 0.52, 16), skinMat);
  neckMesh.position.y = 0.24;
  neckMesh.userData.isPrimaryTint = true;
  neckPivot.add(neckMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.48, 0.08);
  headPivot.rotation.x = -0.25;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skinMat);
  skull.scale.set(0.95, 0.88, 1.25);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  // Brow crests
  [-1, 1].forEach((side) => {
    const crest = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.14, 4, 8),
      makePBR({ color: '#365627', roughness: 0.72 }),
    );
    crest.rotation.x = Math.PI / 2 - 0.15;
    crest.position.set(side * 0.14, 0.14, 0.12);
    headPivot.add(crest);
  });

  const { upperJaw, jawPivot } = createToothedJaw(0.18, 0.44, mainColor, bellyColor, 6);
  upperJaw.position.set(0, -0.01, 0.12);
  headPivot.add(upperJaw);
  upperJaw.add(jawPivot);
  rig.jaw = jawPivot;

  const eyes = createEyePair(0.16, 0.08, 0.16, 0.045, 0xd97706);
  headPivot.add(eyes);

  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // Iconic tiny 2-clawed forelimbs tucked cleanly in front of chest
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot } = createAnatomicalLimb({
      upperLength: 0.18,
      lowerLength: 0.16,
      radiusTop: 0.055,
      radiusMid: 0.042,
      radiusBottom: 0.032,
      color: mainColor,
      footStyle: 'talon',
      footColor: mainColor,
      footAccent: '#f5efe2',
      isPrimaryTint: true,
      side,
    });
    hipPivot.position.set(side * 0.27, -0.06, 0.56);
    hipPivot.rotation.set(-0.55, 0, side * 0.12);
    kneePivot.rotation.x = -0.82;
    body.add(hipPivot);
    rig.arms?.push(hipPivot);
    rig.elbows?.push(kneePivot);
  });

  // Heavy muscular bipedal hind legs with 3-clawed talon feet
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.62,
      lowerLength: 0.58,
      radiusTop: 0.21,
      radiusMid: 0.12,
      radiusBottom: 0.085,
      color: mainColor,
      footStyle: 'talon',
      footColor: mainColor,
      footAccent: '#e7dec9',
      isPrimaryTint: true,
      isHindLeg: true,
      side,
    });
    hipPivot.position.set(side * 0.3, -0.18, -0.08);
    hipPivot.rotation.x = -0.16;
    kneePivot.rotation.x = 0.34;
    anklePivot.rotation.x = -0.18;
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Thick counterbalancing tail
  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, 0.02, -0.52],
      [0, 0.06, -1.04],
      [0, 0.1, -1.52],
    ],
    0.26,
    mainColor,
    scaleTex,
  );
  tail.position.set(0, 0.04, -0.58);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

// 2. VELOCIRAPTOR
export function createVelociraptor(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#b4532a';
  const bellyColor = '#e8cfa4';
  const featherColor = '#dc2626';
  const scaleTex = getDinoScalesTexture('#ffffff', '#94a3b8');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    arms: [],
    elbows: [],
    legKind: 'dino_biped',
  };

  const body = new THREE.Group();
  body.position.set(0, 0.92, 0);
  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.68 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skinMat);
  torso.scale.set(0.82, 0.78, 1.55);
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 12),
    makePBR({ color: bellyColor, roughness: 0.75 }),
  );
  belly.scale.set(0.75, 0.56, 1.48);
  belly.position.set(0, -0.09, 0.04);
  body.add(belly);

  // Sleek forward-angled neck & feathered head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.08, 0.34);
  neckPivot.rotation.x = 0.58;
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.42, 14), skinMat);
  neckMesh.position.y = 0.19;
  neckMesh.userData.isPrimaryTint = true;
  neckPivot.add(neckMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.39, 0.04);
  headPivot.rotation.x = -0.52;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), skinMat);
  skull.scale.set(0.85, 0.78, 1.35);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  // Feathered cranial plumes
  for (let i = 0; i < 4; i++) {
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.025, 0.16, 6),
      makePBR({ color: featherColor, roughness: 0.65 }),
    );
    plume.rotation.x = -Math.PI / 2 + 0.35;
    plume.position.set((i - 1.5) * 0.028, 0.1, -0.08 - (i % 2) * 0.03);
    headPivot.add(plume);
  }

  const { upperJaw, jawPivot } = createToothedJaw(0.1, 0.32, mainColor, bellyColor, 5);
  upperJaw.position.set(0, -0.01, 0.1);
  headPivot.add(upperJaw);
  upperJaw.add(jawPivot);
  rig.jaw = jawPivot;

  headPivot.add(createEyePair(0.095, 0.04, 0.1, 0.03, 0xf59e0b));
  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // Agile feathered grasping forelimbs
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot } = createAnatomicalLimb({
      upperLength: 0.2,
      lowerLength: 0.22,
      radiusTop: 0.045,
      radiusMid: 0.034,
      radiusBottom: 0.025,
      color: mainColor,
      footStyle: 'talon',
      footColor: mainColor,
      footAccent: '#f8fafc',
      isPrimaryTint: true,
      side,
    });
    const wingFringe = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      makePBR({ color: featherColor, roughness: 0.72 }),
    );
    wingFringe.scale.set(0.32, 1.15, 0.75);
    wingFringe.position.set(0, -0.1, -0.05);
    kneePivot.add(wingFringe);

    hipPivot.position.set(side * 0.18, -0.04, 0.26);
    hipPivot.rotation.set(-0.42, 0, side * 0.14);
    kneePivot.rotation.x = -0.95;
    body.add(hipPivot);
    rig.arms?.push(hipPivot);
    rig.elbows?.push(kneePivot);
  });

  // Slender springy predator legs
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.44,
      lowerLength: 0.44,
      radiusTop: 0.12,
      radiusMid: 0.068,
      radiusBottom: 0.046,
      color: mainColor,
      footStyle: 'talon',
      footColor: mainColor,
      footAccent: '#f8fafc',
      isPrimaryTint: true,
      isHindLeg: true,
      side,
    });
    hipPivot.position.set(side * 0.18, -0.1, -0.05);
    hipPivot.rotation.x = -0.2;
    kneePivot.rotation.x = 0.4;
    anklePivot.rotation.x = -0.2;
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Long stiff balancing tail
  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, 0.02, -0.46],
      [0, 0.05, -0.95],
      [0, 0.06, -1.42],
    ],
    0.14,
    mainColor,
    scaleTex,
  );
  tail.position.set(0, 0.04, -0.34);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

// 3. TRICERATOPS
export function createTriceratops(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#65804e';
  const frillEdgeColor = '#d9b578';
  const scaleTex = getDinoScalesTexture('#ffffff', '#94a3b8');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'pillar',
  };

  const body = new THREE.Group();
  body.position.set(0, 0.92, 0);
  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.74 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 18), skinMat);
  torso.scale.set(0.92, 0.86, 1.38);
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.08, 0.56);
  const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.28, 16), skinMat);
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.z = 0.1;
  neckCollar.userData.isPrimaryTint = true;
  neckPivot.add(neckCollar);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.04, 0.28);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), skinMat);
  skull.scale.set(1.0, 0.85, 1.25);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  // Signature wide bone neck frill with scalloped horn studs
  const frill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.44, 0.09, 22, 1, false, -Math.PI * 0.65, Math.PI * 1.3),
    skinMat,
  );
  frill.rotation.x = Math.PI / 2 - 0.36;
  frill.position.set(0, 0.2, -0.08);
  frill.userData.isPrimaryTint = true;
  headPivot.add(frill);

  for (let i = -3; i <= 3; i++) {
    const ang = i * 0.28;
    const stud = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.1, 6),
      makeGlossy(frillEdgeColor, 0.35, 0.05),
    );
    stud.position.set(Math.sin(ang) * 0.5, 0.2 + Math.cos(ang) * 0.48, -0.15 - Math.cos(ang) * 0.16);
    stud.rotation.z = -ang;
    stud.rotation.x = -0.35;
    headPivot.add(stud);
  }

  // Parrot beak snout + nasal horn + twin curved brow horns
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.32, 12),
    makePBR({ color: '#c4ab7d', roughness: 0.65 }),
  );
  beak.rotation.x = Math.PI / 2 + 0.18;
  beak.position.set(0, -0.06, 0.38);
  headPivot.add(beak);

  const nasalHorn = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.22, 10),
    makeGlossy('#ebe3cf', 0.25, 0.08),
  );
  nasalHorn.rotation.x = 0.22;
  nasalHorn.position.set(0, 0.1, 0.34);
  headPivot.add(nasalHorn);

  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const browHorn = createCurvedHorn(side, 1.55, '#ebe3cf', '#3f3f46');
    browHorn.position.set(side * 0.14, 0.16, 0.08);
    browHorn.rotation.x = 0.92;
    browHorn.rotation.z = -side * 0.22;
    headPivot.add(browHorn);
  });

  headPivot.add(createEyePair(0.2, 0.04, 0.14, 0.042, 0x2c1e12));
  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // 4 Heavy Quadruped Pillar Legs
  const legPos: [number, number, boolean][] = [
    [-0.32, 0.34, false],
    [0.32, 0.34, false],
    [-0.34, -0.36, true],
    [0.34, -0.36, true],
  ];
  legPos.forEach(([lx, lz, isHind], idx) => {
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.38,
      lowerLength: 0.36,
      radiusTop: 0.14,
      radiusMid: 0.115,
      radiusBottom: 0.105,
      color: mainColor,
      footStyle: 'elephant_foot',
      footColor: mainColor,
      isPrimaryTint: true,
      isHindLeg: isHind,
      side,
    });
    hipPivot.position.set(lx, -0.16, lz);
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, -0.05, -0.4],
      [0, -0.08, -0.78],
    ],
    0.18,
    mainColor,
    scaleTex,
  );
  tail.position.set(0, 0, -0.62);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

// 4. BRACHIOSAURUS
export function createBrachiosaurus(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#5b8a72';
  const bellyColor = '#b9d4b4';
  const scaleTex = getDinoScalesTexture('#ffffff', '#94a3b8');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'pillar',
  };

  const body = new THREE.Group();
  body.position.set(0, 1.38, 0);
  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.72 });

  // Sloped sauropod torso (high chest/shoulders)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), skinMat);
  torso.scale.set(0.84, 0.92, 1.38);
  torso.rotation.x = -0.22;
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 12),
    makePBR({ color: bellyColor, roughness: 0.78 }),
  );
  belly.scale.set(0.75, 0.64, 1.32);
  belly.position.set(0, -0.22, 0.04);
  body.add(belly);

  // Towering graceful long neck + domed crest head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.34, 0.56);
  neckPivot.rotation.x = 0.26;

  const neckSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.05, 16), skinMat);
  neckSeg1.position.y = 0.52;
  neckSeg1.userData.isPrimaryTint = true;
  neckPivot.add(neckSeg1);

  const neckSeg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.98, 14), skinMat);
  neckSeg2.position.set(0, 1.44, 0.05);
  neckSeg2.rotation.x = 0.12;
  neckSeg2.userData.isPrimaryTint = true;
  neckPivot.add(neckSeg2);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.94, 0.12);
  headPivot.rotation.x = -0.22;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), skinMat);
  skull.scale.set(0.85, 0.85, 1.25);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), skinMat);
  crest.scale.set(0.65, 1.1, 1.05);
  crest.position.set(0, 0.12, 0.06);
  crest.userData.isPrimaryTint = true;
  headPivot.add(crest);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat);
  snout.scale.set(0.82, 0.65, 1.35);
  snout.position.set(0, -0.03, 0.18);
  snout.userData.isPrimaryTint = true;
  headPivot.add(snout);

  headPivot.add(createEyePair(0.11, 0.05, 0.1, 0.032, 0x261a12));
  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // Taller front pillar legs + sturdy rear pillar legs
  const legDefs: [number, number, number, boolean][] = [
    [-0.32, 0.42, 0.66, false],
    [0.32, 0.42, 0.66, false],
    [-0.32, -0.44, 0.56, true],
    [0.32, -0.44, 0.56, true],
  ];
  legDefs.forEach(([lx, lz, halfLen, isHind], idx) => {
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: halfLen,
      lowerLength: halfLen * 0.94,
      radiusTop: 0.15,
      radiusMid: 0.125,
      radiusBottom: 0.115,
      color: mainColor,
      footStyle: 'elephant_foot',
      footColor: mainColor,
      isPrimaryTint: true,
      isHindLeg: isHind,
      side,
    });
    hipPivot.position.set(lx, isHind ? -0.18 : 0.02, lz);
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, -0.06, -0.58],
      [0, -0.12, -1.18],
      [0, -0.1, -1.72],
    ],
    0.2,
    mainColor,
    scaleTex,
  );
  tail.position.set(0, -0.06, -0.66);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

// 5. STEGOSAURUS
export function createStegosaurus(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#5d7a3a';
  const plateColor = '#c26538';
  const scaleTex = getDinoScalesTexture('#ffffff', '#94a3b8');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'pillar',
  };

  const body = new THREE.Group();
  body.position.set(0, 0.88, 0);
  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.72 });
  const plateMat = makePBR({ color: plateColor, roughness: 0.56 });

  // Arched back torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.44, 22, 18), skinMat);
  torso.scale.set(0.84, 0.96, 1.38);
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  // Double staggered row of diamond dorsal armor plates!
  const plateSizes = [0.16, 0.24, 0.3, 0.27, 0.2, 0.14];
  plateSizes.forEach((sz, idx) => {
    const z = 0.44 - idx * 0.19;
    const y = 0.36 + Math.sin((idx / 5) * Math.PI) * 0.14;
    const side = idx % 2 === 0 ? -1 : 1;
    const plate = new THREE.Mesh(new THREE.OctahedronGeometry(sz, 0), plateMat);
    plate.scale.set(0.18, 1.15, 0.88);
    plate.position.set(side * 0.08, y, z);
    plate.rotation.z = -side * 0.12;
    body.add(plate);
  });

  // Low neck + compact armored beak head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, -0.02, 0.54);
  neckPivot.rotation.x = 0.95;
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.38, 14), skinMat);
  neckMesh.position.y = 0.18;
  neckMesh.userData.isPrimaryTint = true;
  neckPivot.add(neckMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.38, 0.02);
  headPivot.rotation.x = -0.82;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), skinMat);
  skull.scale.set(0.85, 0.78, 1.45);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);
  headPivot.add(createEyePair(0.088, 0.03, 0.08, 0.028, 0x261a12));
  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // 4 Sturdy Legs (hind slightly taller giving signature arched posture)
  const legs: [number, number, number, boolean][] = [
    [-0.28, 0.34, 0.32, false],
    [0.28, 0.34, 0.32, false],
    [-0.3, -0.34, 0.38, true],
    [0.3, -0.34, 0.38, true],
  ];
  legs.forEach(([lx, lz, halfLen, isHind], idx) => {
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: halfLen,
      lowerLength: halfLen * 0.95,
      radiusTop: 0.125,
      radiusMid: 0.1,
      radiusBottom: 0.09,
      color: mainColor,
      footStyle: 'elephant_foot',
      footColor: mainColor,
      isPrimaryTint: true,
      isHindLeg: isHind,
      side,
    });
    hipPivot.position.set(lx, isHind ? -0.14 : -0.22, lz);
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // 4-spiked thagomizer tail
  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, -0.02, -0.42],
      [0, 0.02, -0.84],
    ],
    0.16,
    mainColor,
    scaleTex,
    false,
    true,
  );
  tail.position.set(0, 0.04, -0.58);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

// 6. ANKYLOSAURUS
export function createAnkylosaurus(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#7c6548';
  const armorColor = '#a18661';
  const scaleTex = getDinoScalesTexture('#ffffff', '#6b7280');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'pillar',
  };

  const body = new THREE.Group();
  body.position.set(0, 0.68, 0);
  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.78 });
  const armorMat = makePBR({ color: armorColor, roughness: 0.62 });

  const carapace = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 16), skinMat);
  carapace.scale.set(1.18, 0.56, 1.38);
  carapace.userData.isPrimaryTint = true;
  body.add(carapace);

  // Dorsal osteoderm armor studs + lateral flank spikes
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const stud = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.09, 6), armorMat);
      stud.position.set(row * 0.24, 0.25, col * 0.34);
      body.add(stud);
    }
  }
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const spk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), armorMat);
      spk.rotation.z = -side * Math.PI * 0.45;
      spk.position.set(side * 0.58, 0, 0.38 - i * 0.26);
      body.add(spk);
    }
  });

  // Broad horned skull
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0, 0.64);
  const headPivot = new THREE.Group();
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), skinMat);
  skull.scale.set(1.15, 0.68, 1.25);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 8), armorMat);
    horn.rotation.z = -side * 1.1;
    horn.rotation.x = -0.35;
    horn.position.set(side * 0.22, 0.06, -0.06);
    headPivot.add(horn);
  });
  headPivot.add(createEyePair(0.17, 0.04, 0.12, 0.032, 0x292524));
  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // Short sturdy legs
  const legPos: [number, number][] = [
    [-0.36, 0.32],
    [0.36, 0.32],
    [-0.38, -0.34],
    [0.38, -0.34],
  ];
  legPos.forEach(([lx, lz], idx) => {
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.26,
      lowerLength: 0.24,
      radiusTop: 0.12,
      radiusMid: 0.1,
      radiusBottom: 0.09,
      color: mainColor,
      footStyle: 'elephant_foot',
      footColor: mainColor,
      isPrimaryTint: true,
      side,
    });
    hipPivot.position.set(lx, -0.1, lz);
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Heavy bone-clubbed tail
  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, 0, -0.45],
      [0, 0.02, -0.92],
    ],
    0.15,
    mainColor,
    scaleTex,
    true,
  );
  tail.position.set(0, 0, -0.62);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

// 7. PTERANODON
export function createPteranodon(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#c97a3a';
  const wingMembraneColor = '#e3a562';

  const rig: RigHandles = {
    wings: [],
    wingElbows: [],
    legs: [],
    knees: [],
    ankles: [],
    legKind: 'bird',
  };

  const body = new THREE.Group();
  body.position.set(0, 0.72, 0);
  const skinMat = makePBR({ color: mainColor, roughness: 0.65 });
  const wingMat = makePBR({ color: wingMembraneColor, roughness: 0.72 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), skinMat);
  torso.scale.set(0.85, 0.8, 1.45);
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  // Swept cranial crest + long pointed beak
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.1, 0.24);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 12), skinMat);
  neck.rotation.x = 0.55;
  neck.position.set(0, 0.09, 0.05);
  neck.userData.isPrimaryTint = true;
  neckPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.19, 0.12);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat);
  skull.scale.set(0.85, 0.85, 1.25);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 8), skinMat);
  crest.rotation.x = -Math.PI / 2 - 0.28;
  crest.scale.set(0.42, 1, 1);
  crest.position.set(0, 0.08, -0.22);
  crest.userData.isPrimaryTint = true;
  headPivot.add(crest);

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.46, 10),
    makeGlossy('#d99b43', 0.35, 0.06),
  );
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.3);
  headPivot.add(beak);
  headPivot.add(createEyePair(0.068, 0.025, 0.08, 0.024, 0x1e1b18));

  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // Large 2-segment Articulated Leathery Wings
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.15, 0.08, 0.06);

    const innerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.48, 8), skinMat);
    innerArm.rotation.z = side * (Math.PI / 2);
    innerArm.position.x = side * 0.24;
    innerArm.userData.isPrimaryTint = true;
    wingPivot.add(innerArm);

    const innerMembrane = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), wingMat);
    innerMembrane.scale.set(1.0, 0.12, 0.72);
    innerMembrane.position.set(side * 0.24, -0.01, -0.14);
    wingPivot.add(innerMembrane);

    const wingElbow = new THREE.Group();
    wingElbow.position.x = side * 0.48;

    const outerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.014, 0.62, 8), skinMat);
    outerArm.rotation.z = side * (Math.PI / 2);
    outerArm.position.x = side * 0.31;
    wingElbow.add(outerArm);

    const outerMembrane = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.66, 4), wingMat);
    outerMembrane.rotation.z = -side * (Math.PI / 2);
    outerMembrane.scale.set(0.14, 1, 0.9);
    outerMembrane.position.set(side * 0.32, -0.01, -0.12);
    wingElbow.add(outerMembrane);

    wingPivot.add(wingElbow);
    body.add(wingPivot);
    rig.wings?.push(wingPivot);
    rig.wingElbows?.push(wingElbow);
  });

  // Compact tucked legs
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.2,
      lowerLength: 0.2,
      radiusTop: 0.038,
      radiusMid: 0.026,
      radiusBottom: 0.02,
      color: mainColor,
      footStyle: 'talon',
      footColor: mainColor,
      isPrimaryTint: true,
      side,
    });
    hipPivot.position.set(side * 0.1, -0.12, -0.1);
    hipPivot.rotation.x = 0.28;
    kneePivot.rotation.x = -0.36;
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

// 8. MYTHICAL DRAGON
export function createDragon(): THREE.Group {
  const root = new THREE.Group();
  const mainColor = '#b91c1c';
  const bellyColor = '#f59e0b';
  const wingMembrane = '#f97316';
  const scaleTex = getDinoScalesTexture('#ffffff', '#6b7280');

  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    wings: [],
    wingElbows: [],
    legKind: 'digitigrade',
  };

  const body = new THREE.Group();
  body.position.set(0, 0.96, 0);
  const skinMat = makePBR({ color: mainColor, map: scaleTex, roughness: 0.62, metalness: 0.08 });
  const bellyMat = makePBR({ color: bellyColor, roughness: 0.58 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 18), skinMat);
  torso.scale.set(0.84, 0.82, 1.45);
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  const chestPlates = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), bellyMat);
  chestPlates.scale.set(0.74, 0.62, 1.32);
  chestPlates.position.set(0, -0.18, 0.08);
  body.add(chestPlates);

  // Dorsal spine ridges
  for (let i = 0; i < 6; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 6), bellyMat);
    spike.position.set(0, 0.34 - i * 0.02, 0.32 - i * 0.18);
    spike.rotation.x = -0.35;
    body.add(spike);
  }

  // Arched dragon neck + horned skull + toothed jaw
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.18, 0.5);
  neckPivot.rotation.x = 0.24;
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.62, 16), skinMat);
  neckMesh.position.y = 0.3;
  neckMesh.userData.isPrimaryTint = true;
  neckPivot.add(neckMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.6, 0.06);
  headPivot.rotation.x = -0.22;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), skinMat);
  skull.scale.set(0.92, 0.84, 1.25);
  skull.userData.isPrimaryTint = true;
  headPivot.add(skull);

  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const horn = createCurvedHorn(side, 1.15, '#fde68a', '#27272a');
    horn.position.set(side * 0.11, 0.14, -0.04);
    horn.rotation.x = -0.78;
    headPivot.add(horn);
  });

  const { upperJaw, jawPivot } = createToothedJaw(0.14, 0.36, mainColor, bellyColor, 5);
  upperJaw.position.set(0, -0.02, 0.1);
  headPivot.add(upperJaw);
  upperJaw.add(jawPivot);
  rig.jaw = jawPivot;
  headPivot.add(createEyePair(0.13, 0.06, 0.14, 0.038, 0xfacc15));

  neckPivot.add(headPivot);
  body.add(neckPivot);
  rig.neck = neckPivot;
  rig.head = headPivot;

  // 2-Segment Articulated Bat Wings on shoulders
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.26, 0.24, 0.18);

    const spar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.54, 8), skinMat);
    spar1.rotation.z = side * (Math.PI / 2);
    spar1.position.x = side * 0.27;
    spar1.userData.isPrimaryTint = true;
    wingPivot.add(spar1);

    const web1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 12, 10),
      makePBR({ color: wingMembrane, roughness: 0.68 }),
    );
    web1.scale.set(1.0, 0.1, 0.78);
    web1.position.set(side * 0.27, -0.01, -0.16);
    wingPivot.add(web1);

    const wingElbow = new THREE.Group();
    wingElbow.position.x = side * 0.54;

    const spar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.016, 0.64, 8), skinMat);
    spar2.rotation.z = side * (Math.PI / 2);
    spar2.position.x = side * 0.32;
    wingElbow.add(spar2);

    const web2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.68, 4),
      makePBR({ color: wingMembrane, roughness: 0.68 }),
    );
    web2.rotation.z = -side * (Math.PI / 2);
    web2.scale.set(0.12, 1, 0.92);
    web2.position.set(side * 0.34, -0.01, -0.14);
    wingElbow.add(web2);

    wingPivot.add(wingElbow);
    body.add(wingPivot);
    rig.wings?.push(wingPivot);
    rig.wingElbows?.push(wingElbow);
  });

  // 4 Clawed Legs
  const legPos: [number, number, boolean][] = [
    [-0.28, 0.34, false],
    [0.28, 0.34, false],
    [-0.3, -0.36, true],
    [0.3, -0.36, true],
  ];
  legPos.forEach(([lx, lz, isHind], idx) => {
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.4,
      lowerLength: 0.38,
      radiusTop: 0.11,
      radiusMid: 0.08,
      radiusBottom: 0.06,
      color: mainColor,
      footStyle: 'talon',
      footColor: mainColor,
      footAccent: '#fde68a',
      isPrimaryTint: true,
      isHindLeg: isHind,
      side,
    });
    hipPivot.position.set(lx, -0.16, lz);
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  // Spade-tipped sweeping tail
  const tail = createTaperingTail(
    [
      [0, 0, 0],
      [0, -0.04, -0.52],
      [0, 0.04, -1.04],
      [0, 0.14, -1.52],
    ],
    0.16,
    mainColor,
    scaleTex,
  );
  const spade = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), bellyMat);
  spade.scale.set(1.25, 0.35, 1.45);
  spade.position.set(0, 0.14, -1.54);
  tail.add(spade);
  tail.position.set(0, 0.02, -0.56);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}
