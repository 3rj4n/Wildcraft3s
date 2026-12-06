import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { attachRig, createAnatomicalLimb, RigHandles } from '../rigHelpers';
import { buildHumanHead } from './humanFaceBuilder';

interface HumanSpec {
  id: string;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  lipColor: string;
  eyeColor: number;
  isStickman?: boolean;
  isFemale?: boolean;
  isElder?: boolean;
  isRobot?: boolean;
  isAlien?: boolean;
  hasBeard?: boolean;
  hasEyepatch?: boolean;
  hasHat?:
    | 'explorer'
    | 'farmer'
    | 'cap'
    | 'wizard'
    | 'pirate'
    | 'astronaut'
    | 'knight'
    | 'ninja'
    | 'none';
  hasGlasses?: boolean;
  hasCape?: boolean;
  hasJetpack?: boolean;
  hasPauldrons?: boolean;
  hasStaff?: boolean;
  hasKatana?: boolean;
}

const HUMAN_SPECS: Record<string, HumanSpec> = {
  male: {
    id: 'male',
    shirtColor: '#3b82f6',
    pantsColor: '#1e3a5f',
    skinColor: '#f1c29b',
    hairColor: '#3b2518',
    lipColor: '#c9786d',
    eyeColor: 0x3b2618,
    hasHat: 'none',
  },
  female: {
    id: 'female',
    shirtColor: '#ec4899',
    pantsColor: '#334155',
    skinColor: '#f4cbb0',
    hairColor: '#5c3317',
    lipColor: '#d46072',
    eyeColor: 0x2b5876,
    isFemale: true,
    hasHat: 'none',
  },
  child: {
    id: 'child',
    shirtColor: '#22c55e',
    pantsColor: '#2563eb',
    skinColor: '#f5ccb0',
    hairColor: '#784421',
    lipColor: '#d48278',
    eyeColor: 0x2e6f40,
    hasHat: 'cap',
  },
  old_man: {
    id: 'old_man',
    shirtColor: '#78716c',
    pantsColor: '#44403c',
    skinColor: '#ebc0a0',
    hairColor: '#e5e7eb',
    lipColor: '#be7c72',
    eyeColor: 0x4b6a88,
    isElder: true,
    hasGlasses: true,
    hasHat: 'none',
  },
  old_woman: {
    id: 'old_woman',
    shirtColor: '#a855f7',
    pantsColor: '#475569',
    skinColor: '#edd0ba',
    hairColor: '#e5e7eb',
    lipColor: '#c76878',
    eyeColor: 0x3d5a73,
    isFemale: true,
    isElder: true,
    hasGlasses: true,
    hasHat: 'none',
  },
  stickman: {
    id: 'stickman',
    shirtColor: '#1e293b',
    pantsColor: '#1e293b',
    skinColor: '#f8fafc',
    hairColor: '#1e293b',
    lipColor: '#1e293b',
    eyeColor: 0x1e293b,
    isStickman: true,
    hasHat: 'none',
  },
  explorer: {
    id: 'explorer',
    shirtColor: '#b48a5a',
    pantsColor: '#5c4b32',
    skinColor: '#eab892',
    hairColor: '#3b2518',
    lipColor: '#c47568',
    eyeColor: 0x4a3520,
    hasHat: 'explorer',
  },
  farmer: {
    id: 'farmer',
    shirtColor: '#2563eb',
    pantsColor: '#1d4ed8',
    skinColor: '#ebb994',
    hairColor: '#6b3e1f',
    lipColor: '#c5786c',
    eyeColor: 0x3b6040,
    hasHat: 'farmer',
  },
  teacher: {
    id: 'teacher',
    shirtColor: '#0f766e',
    pantsColor: '#1e293b',
    skinColor: '#ecc0a1',
    hairColor: '#291d16',
    lipColor: '#be5c6c',
    eyeColor: 0x38281c,
    isFemale: true,
    hasGlasses: true,
    hasHat: 'none',
  },
  superhero: {
    id: 'superhero',
    shirtColor: '#dc2626',
    pantsColor: '#1d4ed8',
    skinColor: '#f1c29b',
    hairColor: '#18181b',
    lipColor: '#c9786d',
    eyeColor: 0x1d4ed8,
    hasCape: true,
    hasHat: 'none',
  },
  robot: {
    id: 'robot',
    shirtColor: '#64748b',
    pantsColor: '#475569',
    skinColor: '#94a3b8',
    hairColor: '#38bdf8',
    lipColor: '#38bdf8',
    eyeColor: 0x38bdf8,
    isRobot: true,
    hasHat: 'none',
  },
  astronaut: {
    id: 'astronaut',
    shirtColor: '#f1f5f9',
    pantsColor: '#e2e8f0',
    skinColor: '#f1c29b',
    hairColor: '#4a2e1b',
    lipColor: '#c9786d',
    eyeColor: 0x2563eb,
    hasHat: 'astronaut',
    hasJetpack: true,
  },
  knight: {
    id: 'knight',
    shirtColor: '#cbd5e1',
    pantsColor: '#64748b',
    skinColor: '#ecc0a1',
    hairColor: '#3b2518',
    lipColor: '#c47568',
    eyeColor: 0x334155,
    hasHat: 'knight',
    hasPauldrons: true,
  },
  wizard: {
    id: 'wizard',
    shirtColor: '#312e81',
    pantsColor: '#1e1b4b',
    skinColor: '#ecc0a1',
    hairColor: '#e2e8f0',
    lipColor: '#be7c72',
    eyeColor: 0x38bdf8,
    hasBeard: true,
    hasHat: 'wizard',
    hasStaff: true,
  },
  pirate: {
    id: 'pirate',
    shirtColor: '#991b1b',
    pantsColor: '#1c1917',
    skinColor: '#e7b38b',
    hairColor: '#291d16',
    lipColor: '#b96e64',
    eyeColor: 0x3b2618,
    hasBeard: true,
    hasEyepatch: true,
    hasHat: 'pirate',
  },
  ninja: {
    id: 'ninja',
    shirtColor: '#18181b',
    pantsColor: '#09090b',
    skinColor: '#ecc0a1',
    hairColor: '#18181b',
    lipColor: '#c47568',
    eyeColor: 0x27272a,
    hasHat: 'ninja',
    hasKatana: true,
  },
  alien: {
    id: 'alien',
    shirtColor: '#7c3aed',
    pantsColor: '#4c1d95',
    skinColor: '#34d399',
    hairColor: '#facc15',
    lipColor: '#065f46',
    eyeColor: 0x0f172a,
    isAlien: true,
    hasHat: 'none',
  },
};

export function createHumanCharacter(id: string): THREE.Group {
  const spec = HUMAN_SPECS[id] ?? HUMAN_SPECS.male;
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    arms: [],
    elbows: [],
    wrists: [],
    hands: [],
    eyelids: [],
    eyebrows: [],
    legKind: 'human',
  };

  const legLen = spec.isStickman ? 0.72 : 0.68;
  const torsoH = spec.isStickman ? 0.56 : 0.62;
  const bodyY = legLen + torsoH * 0.5;

  // Torso (all limbs, head, and cape are children of body so nothing ever separates!)
  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);

  const torsoMesh = spec.isStickman
    ? new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, torsoH, 12),
        makePBR({ color: spec.shirtColor, roughness: 0.45 }),
      )
    : spec.isRobot
      ? new THREE.Mesh(
          new THREE.BoxGeometry(0.46, torsoH * 0.9, 0.28),
          makePBR({ color: spec.shirtColor, roughness: 0.3, metalness: 0.72 }),
        )
      : new THREE.Mesh(
          new THREE.CapsuleGeometry(spec.isFemale ? 0.19 : 0.22, torsoH - 0.34, 8, 16),
          makePBR({
            color: spec.shirtColor,
            roughness: spec.hasPauldrons ? 0.28 : 0.68,
            metalness: spec.hasPauldrons ? 0.75 : 0.02,
          }),
        );
  if (!spec.isStickman && !spec.isRobot) torsoMesh.scale.set(1.15, 1, 0.78);
  torsoMesh.userData.isPrimaryTint = true;
  body.add(torsoMesh);

  if (!spec.isStickman) {
    const beltColor = spec.id === 'pirate' ? '#dc2626' : spec.id === 'ninja' ? '#dc2626' : '#1e293b';
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.075, 16),
      makePBR({ color: beltColor, roughness: 0.45 }),
    );
    belt.scale.set(1.1, 1, 0.78);
    belt.position.y = -torsoH * 0.36;
    body.add(belt);
  }

  if (spec.isRobot) {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0.08, 0.145);
    body.add(core);
  }

  if (spec.hasJetpack) {
    const packMat = makeGlossy('#cbd5e1', 0.28, 0.45);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.16), packMat);
    pack.position.set(0, 0.04, -0.22);
    body.add(pack);
    [-0.1, 0.1].forEach((ox) => {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.38, 12), packMat);
      tank.position.set(ox, 0.02, -0.26);
      const nozzle = new THREE.Mesh(
        new THREE.ConeGeometry(0.045, 0.08, 10),
        makeGlossy('#334155', 0.3, 0.6),
      );
      nozzle.position.set(ox, -0.2, -0.26);
      body.add(tank, nozzle);
    });
  }

  if (spec.hasPauldrons) {
    const steelMat = makeGlossy('#cbd5e1', 0.22, 0.78);
    const goldMat = makeGlossy('#facc15', 0.22, 0.65);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat);
    crest.scale.set(0.85, 1.15, 0.3);
    crest.position.set(0, 0.1, 0.18);
    body.add(crest);
    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        steelMat,
      );
      pauldron.position.set(side * 0.25, torsoH * 0.36, 0);
      pauldron.rotation.z = -side * 0.45;
      body.add(pauldron);
    });
  }

  if (spec.hasKatana) {
    const scabbard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.018, 0.72, 10),
      makeGlossy('#18181b', 0.28, 0.4),
    );
    scabbard.position.set(0, 0.04, -0.2);
    scabbard.rotation.z = -0.68;
    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.18, 10),
      makePBR({ color: '#dc2626', roughness: 0.65 }),
    );
    hilt.position.set(0.27, 0.32, -0.2);
    hilt.rotation.z = -0.68;
    body.add(scabbard, hilt);
  }

  if (spec.hasCape) {
    const emblem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      makeGlossy('#facc15', 0.2, 0.4),
    );
    emblem.scale.set(1, 1, 0.3);
    emblem.position.set(0, 0.12, 0.19);
    body.add(emblem);

    const capePivot = new THREE.Group();
    capePivot.position.set(0, torsoH * 0.42, -0.16);
    const capeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.92, 0.03),
      makePBR({ color: '#facc15', roughness: 0.55 }),
    );
    capeMesh.position.set(0, -0.46, -0.04);
    capePivot.add(capeMesh);
    capePivot.rotation.x = 0.22;
    body.add(capePivot);
    rig.cape = capePivot;
  }

  // Sculpted Realistic Human Head, Face, Hair & Expressions
  const head = buildHumanHead(spec, rig, torsoH);
  body.add(head);
  rig.head = head;

  // Arms attached deeply into torso shoulders with elbow, wrist, and articulated 5-finger hands!
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot, handRig } = createAnatomicalLimb({
      upperLength: 0.26,
      lowerLength: 0.25,
      radiusTop: spec.isStickman ? 0.036 : 0.072,
      radiusMid: spec.isStickman ? 0.032 : 0.056,
      radiusBottom: spec.isStickman ? 0.028 : 0.044,
      color: spec.shirtColor,
      lowerColor:
        spec.isStickman || spec.isRobot || spec.hasHat === 'astronaut' || spec.hasHat === 'knight'
          ? spec.shirtColor
          : spec.skinColor,
      footStyle: 'hand',
      footColor: spec.hasHat === 'knight' ? '#94a3b8' : spec.skinColor,
      isPrimaryTint: true,
      side,
    });
    hipPivot.position.set(
      side * (spec.isStickman ? 0.068 : spec.isRobot ? 0.25 : spec.isFemale ? 0.2 : 0.22),
      torsoH * 0.32,
      0,
    );
    // Natural relaxed shoulder drape + elbow bend
    hipPivot.rotation.z = side * 0.1;
    kneePivot.rotation.x = -0.24;

    if (spec.hasStaff && side === 1) {
      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.026, 1.32, 10),
        makePBR({ color: '#78350f', roughness: 0.8 }),
      );
      staff.position.set(0, -0.02, 0.22);
      staff.rotation.x = Math.PI / 2 - 0.15;
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.075, 0),
        new THREE.MeshStandardMaterial({
          color: '#38bdf8',
          emissive: '#0ea5e9',
          emissiveIntensity: 0.85,
          roughness: 0.15,
        }),
      );
      gem.position.set(0, 0.1, 0.88);
      anklePivot.add(staff, gem);
    }

    body.add(hipPivot);
    rig.arms?.push(hipPivot);
    rig.elbows?.push(kneePivot);
    rig.wrists?.push(anklePivot);
    if (handRig) rig.hands?.push(handRig);
  });

  // Legs attached deeply into pelvis with knee & ankle joints + laced shoes!
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.52,
      lowerLength: legLen * 0.5,
      radiusTop: spec.isStickman ? 0.04 : 0.088,
      radiusMid: spec.isStickman ? 0.036 : 0.068,
      radiusBottom: spec.isStickman ? 0.032 : 0.054,
      color: spec.pantsColor,
      footStyle: 'shoe',
      footColor: spec.hasHat === 'astronaut' ? '#f8fafc' : spec.isRobot ? '#334155' : '#1f2937',
      isHindLeg: true,
      side,
    });
    hipPivot.position.set(side * (spec.isStickman ? 0.08 : 0.12), -torsoH * 0.36, 0);
    hipPivot.rotation.x = -0.04;
    kneePivot.rotation.x = 0.08;
    anklePivot.rotation.x = -0.04;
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
