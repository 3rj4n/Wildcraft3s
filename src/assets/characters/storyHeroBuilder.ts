import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import {
  getDynamicPixelFaceTexture,
  getHoodCrossTexture,
  getStoryFaceTexture,
} from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';

interface ArticulatedSpec {
  heightScale?: number;
  slimLimbs?: boolean;
  skinColor: string;
  torsoColor: string;
  armColor: string;
  legColor: string;
  shoeColor: string;
  roughness?: number;
  metalness?: number;
  voxelHead?: boolean;
  headTex?: THREE.Texture;
}

function createBaseArticulatedBody(spec: ArticulatedSpec) {
  const root = new THREE.Group();
  const s = spec.heightScale ?? 1;
  const limbW = spec.slimLimbs ? 0.14 : 0.24;
  const limbD = spec.slimLimbs ? 0.14 : 0.24;
  const armW = spec.slimLimbs ? 0.12 : 0.21;
  const r = spec.roughness ?? 0.56;
  const m = spec.metalness ?? 0.06;

  const skinMat = makePBR({ color: spec.skinColor, roughness: r, metalness: m });
  const torsoMat = makePBR({ color: spec.torsoColor, roughness: r, metalness: m });
  const armMat = makePBR({ color: spec.armColor, roughness: r, metalness: m });
  const legMat = makePBR({ color: spec.legColor, roughness: 0.65, metalness: m });
  const shoeMat = makePBR({ color: spec.shoeColor, roughness: 0.68, metalness: m });

  const body = new THREE.Group();
  const legLen = 0.72 * s;
  const torsoH = 0.68 * s;
  const torsoW = spec.slimLimbs ? 0.42 : 0.52;
  const torsoD = spec.slimLimbs ? 0.22 : 0.28;
  body.position.y = legLen;

  const torsoMesh = new THREE.Mesh(
    new THREE.BoxGeometry(torsoW, torsoH, torsoD),
    torsoMat,
  );
  torsoMesh.position.y = torsoH * 0.5;
  torsoMesh.userData.isPrimaryTint = true;
  body.add(torsoMesh);

  const headGroup = new THREE.Group();
  headGroup.position.y = torsoH + 0.02;

  if (spec.voxelHead) {
    const hs = 0.46;
    const faceMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: spec.headTex,
      roughness: 0.65,
    });
    const headMesh = new THREE.Mesh(
      new THREE.BoxGeometry(hs, hs, hs),
      [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat],
    );
    headMesh.position.y = hs * 0.5;
    headGroup.add(headMesh);
  } else {
    const headMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.42, 18),
      skinMat,
    );
    headMesh.position.y = 0.21;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat,
    );
    cap.scale.set(1, 0.32, 1);
    cap.position.y = 0.42;
    const bot = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      skinMat,
    );
    bot.scale.set(1, 0.32, 1);
    bot.position.y = 0.02;
    headGroup.add(headMesh, cap, bot);

    if (spec.headTex) {
      const facePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.32),
        new THREE.MeshBasicMaterial({ map: spec.headTex }),
      );
      facePlane.position.set(0, 0.22, 0.242);
      headGroup.add(facePlane);
    }
  }

  body.add(headGroup);

  const arms: THREE.Object3D[] = [];
  const elbows: THREE.Object3D[] = [];
  const wrists: THREE.Object3D[] = [];
  const upperArmLen = 0.32 * s;
  const lowerArmLen = 0.32 * s;

  [-1, 1].forEach((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (torsoW * 0.5 + armW * 0.55), torsoH - 0.06, 0);

    const upperArm = new THREE.Mesh(
      new THREE.BoxGeometry(armW, upperArmLen, armW),
      armMat,
    );
    upperArm.position.y = -upperArmLen * 0.5;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -upperArmLen;

    const lowerArm = new THREE.Mesh(
      new THREE.BoxGeometry(armW * 0.96, lowerArmLen, armW * 0.96),
      armMat,
    );
    lowerArm.position.y = -lowerArmLen * 0.5;
    elbow.add(lowerArm);

    const wrist = new THREE.Group();
    wrist.position.y = -lowerArmLen;
    elbow.add(wrist);

    shoulder.add(elbow);
    body.add(shoulder);
    arms.push(shoulder);
    elbows.push(elbow);
    wrists.push(wrist);
  });

  const legs: THREE.Object3D[] = [];
  const knees: THREE.Object3D[] = [];
  const ankles: THREE.Object3D[] = [];
  const upperLegLen = legLen * 0.52;
  const lowerLegLen = legLen * 0.48;

  [-1, 1].forEach((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * (torsoW * 0.26), 0, 0);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(limbW, upperLegLen, limbD), legMat);
    thigh.position.y = -upperLegLen * 0.5;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -upperLegLen;
    const shin = new THREE.Mesh(
      new THREE.BoxGeometry(limbW * 0.96, lowerLegLen - 0.08, limbD * 0.96),
      legMat,
    );
    shin.position.y = -(lowerLegLen - 0.08) * 0.5;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.y = -(lowerLegLen - 0.08);
    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(limbW * 0.98, 0.1, limbD * 1.06),
      shoeMat,
    );
    boot.position.set(0, -0.04, 0.01);
    ankle.add(boot);
    knee.add(ankle);

    hip.add(knee);
    body.add(hip);
    legs.push(hip);
    knees.push(knee);
    ankles.push(ankle);
  });

  root.add(body);
  return {
    root,
    body,
    headGroup,
    arms,
    elbows,
    wrists,
    legs,
    knees,
    ankles,
    torsoH,
    torsoW,
    torsoD,
  };
}

// 1. ALEX – Main Character (Brown messy block hair, bright blue hoodie, black pants, white sneakers, expressive eyes)
export function createStoryAlex(): THREE.Group {
  const b = createBaseArticulatedBody({
    skinColor: '#fcd5b5',
    torsoColor: '#1d4ed8',
    armColor: '#1d4ed8',
    legColor: '#111827',
    shoeColor: '#f8fafc',
    headTex: getStoryFaceTexture('alex'),
  });

  // Open zip hoodie front detail & light-blue shirt
  const shirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.56, 0.04),
    makePBR({ color: '#60a5fa', roughness: 0.6 }),
  );
  shirt.position.set(0, b.torsoH * 0.5, b.torsoD * 0.5 + 0.01);
  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.1, 0.34),
    makePBR({ color: '#1e40af', roughness: 0.65 }),
  );
  collar.position.set(0, b.torsoH - 0.02, -0.02);
  b.body.add(shirt, collar);

  // Messy Brown Block-Shaped Hair
  const hairMat = makePBR({ color: '#6b3e26', roughness: 0.78 });
  const darkHairMat = makePBR({ color: '#4a2a18', roughness: 0.8 });
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), hairMat);
  crown.position.set(0, 0.44, -0.01);
  const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.12), darkHairMat);
  backHair.position.set(0, 0.25, -0.22);
  b.headGroup.add(crown, backHair);

  const spikes: [number, number, number, number, number, number, number][] = [
    [-0.12, 0.52, 0.08, 0.16, 0.14, 0.2, 0.22],
    [0.08, 0.54, 0.04, 0.18, 0.16, 0.22, -0.18],
    [0.0, 0.49, 0.16, 0.22, 0.1, 0.14, 0.1],
    [-0.23, 0.34, 0.04, 0.08, 0.18, 0.22, 0.12],
    [0.23, 0.34, 0.04, 0.08, 0.18, 0.22, -0.12],
  ];
  spikes.forEach(([sx, sy, sz, w, h, d, rz]) => {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hairMat);
    sp.position.set(sx, sy, sz);
    sp.rotation.z = rz;
    b.headGroup.add(sp);
  });

  attachRig(b.root, {
    body: b.body,
    head: b.headGroup,
    arms: b.arms,
    elbows: b.elbows,
    wrists: b.wrists,
    legs: b.legs,
    knees: b.knees,
    ankles: b.ankles,
    legKind: 'human',
  });
  return b.root;
}

// 2. LUNA – Mysterious Girl (Purple-cyan wavy square hair, cyan jacket, dark trousers, purple eyes)
export function createStoryLuna(): THREE.Group {
  const b = createBaseArticulatedBody({
    slimLimbs: true,
    skinColor: '#fbe1ce',
    torsoColor: '#22d3ee',
    armColor: '#38bdf8',
    legColor: '#1e1b4b',
    shoeColor: '#0f172a',
    headTex: getStoryFaceTexture('luna'),
  });

  // Lavender jacket trim & inner top
  const trimMat = makePBR({ color: '#a855f7', roughness: 0.55 });
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.04), trimMat);
  vest.position.set(0, b.torsoH * 0.5, b.torsoD * 0.5 + 0.01);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.28), trimMat);
  collar.position.set(0, b.torsoH - 0.01, -0.01);
  b.body.add(vest, collar);

  // Cyan-to-Purple Sculpted Blocky Hair Locks
  const cyanHair = makePBR({ color: '#38bdf8', roughness: 0.65 });
  const purpleHair = makePBR({ color: '#a855f7', roughness: 0.68 });
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), cyanHair);
  topCap.position.set(0, 0.44, -0.01);
  const backTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.14), cyanHair);
  backTop.position.set(0, 0.26, -0.22);
  const backLow = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.14), purpleHair);
  backLow.position.set(0, -0.02, -0.24);
  b.headGroup.add(topCap, backTop, backLow);

  [-1, 1].forEach((side) => {
    const bang = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), cyanHair);
    bang.position.set(side * 0.13, 0.4, 0.19);
    const lockTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.18), cyanHair);
    lockTop.position.set(side * 0.24, 0.26, 0.02);
    const lockTip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.18), purpleHair);
    lockTip.position.set(side * 0.25, -0.02, 0.02);
    b.headGroup.add(bang, lockTop, lockTip);
  });

  attachRig(b.root, {
    body: b.body,
    head: b.headGroup,
    arms: b.arms,
    elbows: b.elbows,
    wrists: b.wrists,
    legs: b.legs,
    knees: b.knees,
    ankles: b.ankles,
    legKind: 'human',
  });
  return b.root;
}

// 3. BOLT – Small Cube-Shaped Robot Companion (Metallic grey, green glowing square eyes, small antenna)
export function createStoryBolt(): THREE.Group {
  const b = createBaseArticulatedBody({
    heightScale: 0.72,
    skinColor: '#94a3b8',
    torsoColor: '#64748b',
    armColor: '#94a3b8',
    legColor: '#475569',
    shoeColor: '#334155',
    roughness: 0.3,
    metalness: 0.68,
    voxelHead: true,
  });

  // Replace face with metallic visor & green glowing square eyes
  const visorMat = makeGlossy('#0f172a', 0.18, 0.4);
  const greenGlow = makePBR({
    color: '#4ade80',
    emissive: '#22c55e',
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.04), visorMat);
  screen.position.set(0, 0.24, 0.23);
  b.headGroup.add(screen);

  [-0.09, 0.09].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.03), greenGlow);
    eye.position.set(ex, 0.27, 0.255);
    b.headGroup.add(eye);
  });
  const mouthBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), greenGlow);
  mouthBar.position.set(0, 0.17, 0.255);
  b.headGroup.add(mouthBar);

  // Cute side ears & top antenna
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10),
      makeGlossy('#cbd5e1', 0.25, 0.75),
    );
    ear.rotation.z = Math.PI * 0.5;
    ear.position.set(side * 0.25, 0.24, 0);
    b.headGroup.add(ear);
  });
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8),
    makeGlossy('#cbd5e1', 0.25, 0.75),
  );
  stem.position.set(0, 0.54, 0);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), greenGlow);
  tip.position.set(0, 0.64, 0);
  b.headGroup.add(stem, tip);

  // Chest power plate & green core
  const chestPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.24, 0.04),
    makeGlossy('#334155', 0.3, 0.6),
  );
  chestPlate.position.set(0, b.torsoH * 0.56, b.torsoD * 0.5 + 0.015);
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.03), greenGlow);
  core.position.set(-0.06, b.torsoH * 0.58, b.torsoD * 0.5 + 0.03);
  const spark = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.06, 0.03),
    makePBR({ color: '#fb923c', emissive: '#f97316', emissiveIntensity: 1.2 }),
  );
  spark.position.set(0.08, b.torsoH * 0.58, b.torsoD * 0.5 + 0.03);
  b.body.add(chestPlate, core, spark);

  // Mechanical pincer hands attached to wrists
  b.wrists.forEach((w) => {
    const claw = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.07, 0.12),
      makeGlossy('#475569', 0.3, 0.7),
    );
    claw.position.y = -0.04;
    w.add(claw);
  });

  attachRig(b.root, {
    body: b.body,
    head: b.headGroup,
    arms: b.arms,
    elbows: b.elbows,
    wrists: b.wrists,
    legs: b.legs,
    knees: b.knees,
    ankles: b.ankles,
    legKind: 'human',
  });
  return b.root;
}

// 4. THE ADMIN – Main Antagonist (Tall black block body, dark hood, glowing red square eyes, floating black particles)
export function createStoryTheAdmin(): THREE.Group {
  const b = createBaseArticulatedBody({
    heightScale: 1.24,
    skinColor: '#09090b',
    torsoColor: '#111827',
    armColor: '#111827',
    legColor: '#09090b',
    shoeColor: '#09090b',
    roughness: 0.78,
    voxelHead: true,
  });

  // Glowing fiery-red square eyes, NO visible mouth
  const redEyeMat = makePBR({
    color: '#fca5a5',
    emissive: '#ef4444',
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });
  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.03), redEyeMat);
    eye.position.set(ex, 0.25, 0.232);
    b.headGroup.add(eye);
  });

  // Dark deep hood framing head + tattered cloak coat panels
  const cloakMat = makePBR({ color: '#18181b', roughness: 0.85 });
  const trimMat = makePBR({
    color: '#7f1d1d',
    emissive: '#991b1b',
    emissiveIntensity: 0.35,
    roughness: 0.6,
  });
  const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.56), cloakMat);
  hoodTop.position.set(0, 0.46, 0.01);
  const hoodBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.12), cloakMat);
  hoodBack.position.set(0, 0.24, -0.23);
  [-1, 1].forEach((side) => {
    const sideCowl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.52), cloakMat);
    sideCowl.position.set(side * 0.24, 0.24, 0.01);
    b.headGroup.add(sideCowl);
  });
  b.headGroup.add(hoodTop, hoodBack);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.31), trimMat);
  belt.position.set(0, 0.14, 0);
  const cloakTail = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.65, 0.06), cloakMat);
  cloakTail.position.set(0, 0.12, -0.17);
  cloakTail.rotation.x = 0.16;
  b.body.add(belt, cloakTail);

  // Orbiting Floating Black Shadow Particles
  const orbiters: { pivot: THREE.Object3D; speed: number }[] = [];
  const darkCubeMat = makePBR({ color: '#09090b', roughness: 0.6 });
  const emberCubeMat = makePBR({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 1.4,
  });

  for (let i = 0; i < 8; i++) {
    const pivot = new THREE.Group();
    pivot.position.y = 0.35 + (i % 4) * 0.38;
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.08),
      i % 3 === 0 ? emberCubeMat : darkCubeMat,
    );
    const radius = 0.55 + (i % 2) * 0.2;
    const ang = (i / 8) * Math.PI * 2;
    p.position.set(Math.cos(ang) * radius, 0, Math.sin(ang) * radius);
    pivot.add(p);
    b.root.add(pivot);
    orbiters.push({ pivot, speed: 0.9 + (i % 3) * 0.45 });
  }

  attachRig(b.root, {
    body: b.body,
    head: b.headGroup,
    arms: b.arms,
    elbows: b.elbows,
    wrists: b.wrists,
    legs: b.legs,
    knees: b.knees,
    ankles: b.ankles,
    orbiters,
    legKind: 'human',
  });
  return b.root;
}

// 5. VOXEL WINTER HOODIE HERO (Navy parka hoodie with white fur hood trim & white X emblem)
export function createVoxelHoodieHero(): THREE.Group {
  const b = createBaseArticulatedBody({
    skinColor: '#f5cba7',
    torsoColor: '#172554',
    armColor: '#172554',
    legColor: '#0f172a',
    shoeColor: '#1e293b',
    voxelHead: true,
    headTex: getDynamicPixelFaceTexture({
      key: 'voxel_hoodie_hero',
      skin: '#f5cba7',
      hair: '#451a03',
      hairStyle: 'bangs',
      eyeColor: '#27272a',
      sclera: '#ffffff',
      mouth: '#d9987b',
    }),
  });

  // White inner tee peeking inside open navy hoodie + zipper drawstrings
  const innerTee = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.58, 0.04),
    makePBR({ color: '#f8fafc', roughness: 0.72 }),
  );
  innerTee.position.set(0, b.torsoH * 0.5, b.torsoD * 0.5 + 0.01);
  b.body.add(innerTee);

  // Navy Parka Hood Box with white X pixel decal on left/right sides + White Fur Hood Frame
  const navyMat = makePBR({ color: '#172554', roughness: 0.78 });
  const sideXMat = makePBR({
    color: '#ffffff',
    map: getHoodCrossTexture(),
    roughness: 0.75,
  });
  const hoodShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.52, 0.52),
    [sideXMat, sideXMat, navyMat, navyMat, navyMat, navyMat],
  );
  hoodShell.position.set(0, 0.25, -0.04);
  // Shift slightly back so face shows clearly inside hood opening
  const backHood = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.52, 0.44),
    [sideXMat, sideXMat, navyMat, navyMat, navyMat, navyMat],
  );
  backHood.position.set(0, 0.25, -0.05);
  b.headGroup.remove(hoodShell);
  b.headGroup.add(backHood);

  // White Fur Rim Framing Face
  const furMat = makePBR({ color: '#e2e8f0', roughness: 0.9 });
  const rimTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.1), furMat);
  rimTop.position.set(0, 0.47, 0.19);
  const rimBot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.1), furMat);
  rimBot.position.set(0, 0.02, 0.19);
  [-1, 1].forEach((side) => {
    const rimSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.1), furMat);
    rimSide.position.set(side * 0.24, 0.24, 0.19);
    b.headGroup.add(rimSide);
  });
  b.headGroup.add(rimTop, rimBot);

  attachRig(b.root, {
    body: b.body,
    head: b.headGroup,
    arms: b.arms,
    elbows: b.elbows,
    wrists: b.wrists,
    legs: b.legs,
    knees: b.knees,
    ankles: b.ankles,
    legKind: 'human',
  });
  return b.root;
}
