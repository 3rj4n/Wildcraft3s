import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getBarkTexture, getWaterTexture } from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';

export function createPalmTree(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const barkTex = getBarkTexture('#8c6239');

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.28, 1.4, 0.1),
    new THREE.Vector3(0.55, 2.8, -0.05),
    new THREE.Vector3(0.45, 3.85, 0),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 18, 0.2, 10, false),
    makePBR({ color: '#ffffff', map: barkTex, roughness: 0.88 }),
  );
  root.add(trunk);

  const crown = new THREE.Group();
  crown.position.set(0.45, 3.85, 0);

  // Coconuts
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      makePBR({ color: '#5c3c24', roughness: 0.72 }),
    );
    nut.position.set(Math.cos(ang) * 0.22, -0.1, Math.sin(ang) * 0.22);
    crown.add(nut);
  }

  // Curved palm fronds
  const frondMat = makePBR({ color: '#3a8c45', roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = ang;
    const frondShape = new THREE.Shape();
    frondShape.moveTo(0, 0);
    frondShape.bezierCurveTo(0.4, 0.45, 1.2, 0.3, 1.9, -0.45);
    frondShape.bezierCurveTo(1.15, 0.05, 0.4, 0.18, 0, -0.06);
    const frond = new THREE.Mesh(
      new THREE.ExtrudeGeometry(frondShape, { depth: 0.04, bevelEnabled: false }),
      frondMat,
    );
    frond.userData.isPrimaryTint = true;
    frondPivot.add(frond);
    crown.add(frondPivot);
    rig.foliage?.push(frondPivot);
  }

  root.add(crown);
  attachRig(root, rig);
  return root;
}

export function createPineTree(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const barkTex = getBarkTexture('#5c3c24');

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 1.4, 12),
    makePBR({ color: '#ffffff', map: barkTex, roughness: 0.9 }),
  );
  trunk.position.y = 0.7;
  root.add(trunk);

  const foliagePivot = new THREE.Group();
  foliagePivot.position.y = 1.2;
  const pineMat = makePBR({ color: '#26613a', roughness: 0.78 });
  const tiers = [
    { r: 1.35, h: 1.45, y: 0.55 },
    { r: 1.05, h: 1.3, y: 1.45 },
    { r: 0.72, h: 1.1, y: 2.25 },
  ];
  tiers.forEach((t) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), pineMat);
    cone.position.y = t.y;
    cone.userData.isPrimaryTint = true;
    foliagePivot.add(cone);
  });
  root.add(foliagePivot);
  rig.foliage?.push(foliagePivot);

  attachRig(root, rig);
  return root;
}

export function createOakTree(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const barkTex = getBarkTexture('#694426');
  const barkMat = makePBR({ color: '#ffffff', map: barkTex, roughness: 0.9 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 1.9, 12), barkMat);
  trunk.position.y = 0.95;
  root.add(trunk);

  [-1, 1].forEach((s) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.95, 8), barkMat);
    branch.position.set(s * 0.35, 1.75, 0);
    branch.rotation.z = -s * 0.55;
    root.add(branch);
  });

  const canopy = new THREE.Group();
  canopy.position.y = 2.55;
  const leafMat = makePBR({ color: '#3d8f40', roughness: 0.75 });
  const puffs: [number, number, number, number][] = [
    [0, 0.35, 0, 1.1],
    [-0.75, 0, 0.3, 0.82],
    [0.75, 0.05, -0.25, 0.85],
    [0.2, -0.05, 0.72, 0.78],
    [-0.25, 0.05, -0.7, 0.8],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
    m.position.set(x, y, z);
    m.userData.isPrimaryTint = true;
    canopy.add(m);
  });
  root.add(canopy);
  rig.foliage?.push(canopy);

  attachRig(root, rig);
  return root;
}

export function createBush(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const bushGroup = new THREE.Group();
  const leafMat = makePBR({ color: '#3e8c41', roughness: 0.78 });
  const berryMat = makeGlossy('#e11d48', 0.2, 0.05);

  const puffs: [number, number, number, number][] = [
    [0, 0.42, 0, 0.52],
    [-0.4, 0.3, 0.2, 0.38],
    [0.42, 0.32, -0.15, 0.4],
    [0.12, 0.28, 0.38, 0.36],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
    p.position.set(x, y, z);
    p.userData.isPrimaryTint = true;
    bushGroup.add(p);
  });

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), berryMat);
    b.position.set(Math.cos(a) * 0.48, 0.4 + (i % 2) * 0.16, Math.sin(a) * 0.48);
    bushGroup.add(b);
  }

  root.add(bushGroup);
  rig.foliage?.push(bushGroup);
  attachRig(root, rig);
  return root;
}

export function createFlowers(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const colors = ['#f43f5e', '#fb923c', '#a855f7', '#ec4899'];
  const stemMat = makePBR({ color: '#22c55e', roughness: 0.7 });
  const centerMat = makePBR({ color: '#facc15', roughness: 0.55 });

  const spots: [number, number, number][] = [
    [0, 0, 0.55],
    [-0.3, 0.22, 0.45],
    [0.32, -0.18, 0.5],
    [0.12, 0.32, 0.42],
  ];
  spots.forEach(([x, z, h], idx) => {
    const flower = new THREE.Group();
    flower.position.set(x, 0, z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, h, 8), stemMat);
    stem.position.y = h * 0.5;
    flower.add(stem);

    const head = new THREE.Group();
    head.position.y = h;
    head.rotation.x = 0.25;
    const petalMat = makePBR({ color: colors[idx % colors.length], roughness: 0.5 });
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), petalMat);
      petal.scale.set(0.85, 0.3, 1.35);
      petal.position.set(Math.cos(ang) * 0.12, 0, Math.sin(ang) * 0.12);
      petal.rotation.y = -ang;
      if (idx === 0) petal.userData.isPrimaryTint = true;
      head.add(petal);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), centerMat);
    head.add(core);
    flower.add(head);
    root.add(flower);
    rig.foliage?.push(flower);
  });

  attachRig(root, rig);
  return root;
}

export function createGrassPatch(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const grassMat = makePBR({ color: '#58a63c', roughness: 0.72, side: THREE.DoubleSide });

  for (let i = 0; i < 10; i++) {
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.45 + (i % 3) * 0.12, 5),
      grassMat,
    );
    const ang = (i / 10) * Math.PI * 2;
    const r = 0.08 + (i % 3) * 0.12;
    blade.position.set(Math.cos(ang) * r, 0.22, Math.sin(ang) * r);
    blade.rotation.set(Math.sin(ang) * 0.25, ang, Math.cos(ang) * 0.25);
    blade.userData.isPrimaryTint = true;
    root.add(blade);
    rig.foliage?.push(blade);
  }
  attachRig(root, rig);
  return root;
}

export function createRock(): THREE.Group {
  const root = new THREE.Group();
  const rockMat = makePBR({ color: '#7a8086', roughness: 0.88, flatShading: true });
  const mossMat = makePBR({ color: '#52734d', roughness: 0.85 });

  const rocks: [number, number, number, number, number, number][] = [
    [0, 0.35, 0, 0.68, 0.55, 0.6],
    [-0.55, 0.2, 0.25, 0.38, 0.3, 0.35],
    [0.52, 0.18, -0.2, 0.35, 0.26, 0.34],
  ];
  rocks.forEach(([x, y, z, sx, sy, sz], i) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockMat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.rotation.set(i * 0.5, i * 1.1, 0.2);
    m.userData.isPrimaryTint = true;
    root.add(m);
  });

  const moss = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mossMat);
  moss.scale.set(1.2, 0.3, 1);
  moss.position.set(0.05, 0.72, 0);
  root.add(moss);

  attachRig(root, {});
  return root;
}

export function createMountain(): THREE.Group {
  const root = new THREE.Group();
  const rockMat = makePBR({ color: '#6b7280', roughness: 0.9, flatShading: true });
  const snowMat = makePBR({ color: '#f8fafc', roughness: 0.65, flatShading: true });

  const base = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.6, 7), rockMat);
  base.position.y = 1.8;
  base.userData.isPrimaryTint = true;
  root.add(base);

  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(1.08, 1.48, 7), snowMat);
  snowCap.position.y = 2.92;
  root.add(snowCap);

  const subPeak = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.2, 6), rockMat);
  subPeak.position.set(1.55, 1.1, 0.6);
  subPeak.userData.isPrimaryTint = true;
  root.add(subPeak);

  attachRig(root, {});
  return root;
}

export function createHill(): THREE.Group {
  const root = new THREE.Group();
  const hillMat = makePBR({ color: '#5c9c44', roughness: 0.85 });
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    hillMat,
  );
  mound.scale.set(1.3, 0.55, 1);
  mound.userData.isPrimaryTint = true;
  root.add(mound);
  attachRig(root, {});
  return root;
}

export function createWaterfall(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { waterMeshes: [] };
  const cliffMat = makePBR({ color: '#64748b', roughness: 0.88, flatShading: true });
  const waterTex = getWaterTexture();
  const waterMat = makeGlossy('#38bdf8', 0.15, 0.08);
  waterMat.map = waterTex;
  waterMat.transparent = true;
  waterMat.opacity = 0.88;

  const cliff = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 1.6), cliffMat);
  cliff.position.set(0, 1.4, -0.35);
  root.add(cliff);

  const cascade = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.75, 0.14), waterMat);
  cascade.position.set(0, 1.42, 0.5);
  cascade.userData.isPrimaryTint = true;
  root.add(cascade);
  rig.waterMeshes?.push(cascade);

  const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 0.12, 24), waterMat);
  pool.position.set(0, 0.06, 1.15);
  root.add(pool);
  rig.waterMeshes?.push(pool);

  attachRig(root, rig);
  return root;
}

export function createRiver(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { waterMeshes: [] };
  const waterTex = getWaterTexture();
  const waterMat = makeGlossy('#2596be', 0.16, 0.08);
  waterMat.map = waterTex;
  waterMat.transparent = true;
  waterMat.opacity = 0.86;

  const strip = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 10, 12, 24), waterMat);
  strip.rotation.x = -Math.PI / 2;
  strip.position.y = 0.04;
  strip.userData.isPrimaryTint = true;
  root.add(strip);
  rig.waterMeshes?.push(strip);

  const bankMat = makePBR({ color: '#b59a6a', roughness: 0.9 });
  [-1.75, 1.75].forEach((bx) => {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 10), bankMat);
    bank.position.set(bx, 0.04, 0);
    root.add(bank);
  });

  root.userData.skipGroundSnap = true;
  attachRig(root, rig);
  return root;
}

export function createLake(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { waterMeshes: [] };
  const waterTex = getWaterTexture();
  const waterMat = makeGlossy('#0ea5e9', 0.14, 0.08);
  waterMat.map = waterTex;
  waterMat.transparent = true;
  waterMat.opacity = 0.86;

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.7, 0.08, 28), waterMat);
  basin.scale.set(1.2, 1, 0.9);
  basin.position.y = 0.04;
  basin.userData.isPrimaryTint = true;
  root.add(basin);
  rig.waterMeshes?.push(basin);

  const lilyMat = makePBR({ color: '#65a30d', roughness: 0.65 });
  [
    [-0.9, 0.5],
    [0.8, -0.4],
    [0.3, 1.0],
  ].forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 14), lilyMat);
    pad.position.set(lx, 0.085, lz);
    root.add(pad);
  });

  root.userData.skipGroundSnap = true;
  attachRig(root, rig);
  return root;
}

export function createCloud(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const mat = makePBR({ color: '#ffffff', roughness: 0.92 });
  const puffs: [number, number, number, number][] = [
    [0, 0.2, 0, 0.72],
    [-0.68, 0.05, 0.1, 0.54],
    [0.7, 0.08, -0.08, 0.56],
    [-0.25, 0.35, -0.15, 0.5],
    [0.3, 0.32, 0.18, 0.48],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), mat);
    p.position.set(x, y, z);
    p.userData.isPrimaryTint = true;
    root.add(p);
  });
  attachRig(root, { body: root });
  return root;
}

export function createSun(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const sunMat = makePBR({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.9,
    roughness: 0.35,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.85, 22, 18), sunMat);
  core.userData.isPrimaryTint = true;
  root.add(core);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 8), sunMat);
    ray.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0);
    ray.rotation.z = a - Math.PI / 2;
    root.add(ray);
  }
  attachRig(root, { body: root });
  return root;
}

export function createMoon(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const moonMat = makePBR({
    color: '#e2e8f0',
    emissive: '#94a3b8',
    emissiveIntensity: 0.45,
    roughness: 0.75,
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 22, 18), moonMat);
  orb.userData.isPrimaryTint = true;
  root.add(orb);
  attachRig(root, { body: root });
  return root;
}

export function createStars(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const starMat = makePBR({
    color: '#fef08a',
    emissive: '#fde047',
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });
  for (let i = 0; i < 7; i++) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + (i % 3) * 0.06, 0), starMat);
    star.position.set(
      Math.cos(i * 1.1) * (0.6 + (i % 3) * 0.55),
      Math.sin(i * 1.7) * 0.65,
      Math.sin(i * 0.9) * 0.45,
    );
    root.add(star);
  }
  attachRig(root, { body: root });
  return root;
}

export function createVolcano(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { flameMeshes: [] };
  const basalt = makePBR({ color: '#44403c', roughness: 0.92, flatShading: true });
  const lavaMat = makePBR({
    color: '#ef4444',
    emissive: '#f97316',
    emissiveIntensity: 1.2,
    roughness: 0.3,
  });

  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 2.5, 2.6, 12), basalt);
  cone.position.y = 1.3;
  cone.userData.isPrimaryTint = true;
  root.add(cone);

  const crater = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.55, 0.25, 12), lavaMat);
  crater.position.y = 2.52;
  root.add(crater);

  for (let i = 0; i < 4; i++) {
    const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 - i * 0.03, 0), lavaMat);
    ember.position.set((i - 1.5) * 0.18, 2.8 + i * 0.28, (i % 2 - 0.5) * 0.16);
    root.add(ember);
    rig.flameMeshes?.push(ember);
  }

  attachRig(root, rig);
  return root;
}

export function createSnowLandscape(): THREE.Group {
  const root = new THREE.Group();
  const snowMat = makePBR({ color: '#f1f5f9', roughness: 0.65 });
  const iceMat = makeGlossy('#7dd3fc', 0.12, 0.1);

  const drift = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
    snowMat,
  );
  drift.scale.set(1.2, 0.45, 1.1);
  drift.userData.isPrimaryTint = true;
  root.add(drift);

  for (let i = 0; i < 4; i++) {
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), iceMat);
    crystal.position.set(-0.8 + i * 0.52, 0.52, (i % 2) * 0.4 - 0.2);
    crystal.rotation.z = (i - 1.5) * 0.15;
    root.add(crystal);
  }
  attachRig(root, {});
  return root;
}
