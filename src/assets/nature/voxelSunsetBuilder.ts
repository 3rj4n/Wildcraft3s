import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getVoxelBlockTexture, VoxelBlockKind } from '../../engine/textures';
import { attachRig } from '../rigHelpers';

function voxelMat(kind: VoxelBlockKind) {
  return makePBR({
    color: '#ffffff',
    map: getVoxelBlockTexture(kind),
    roughness: 0.78,
    metalness: 0.02,
  });
}

// 1. VOXEL WATERFALL CLIFF & GLOWING CAVE
export function createVoxelWaterfallCliff(): THREE.Group {
  const root = new THREE.Group();
  const stoneMat = voxelMat('stone');
  const cobbleMat = voxelMat('cobble');
  const grassTop = voxelMat('grass_top');
  const grassSide = voxelMat('grass_side');
  const dirtMat = voxelMat('dirt');
  const barkMat = voxelMat('oak_bark');
  const leafMat = voxelMat('oak_leaves');

  const grassMats = [grassSide, grassSide, grassTop, dirtMat, grassSide, grassSide];

  // Layered stone canyon cliff walls (left + right wings leaving center waterfall & cave recess)
  const blocks: [number, number, number, number, number, number, THREE.Material | THREE.Material[]][] = [
    [-2.0, 1.5, -0.5, 2.2, 3.0, 2.6, stoneMat],
    [2.0, 1.5, -0.5, 2.2, 3.0, 2.6, stoneMat],
    [0, 2.6, -1.2, 2.0, 1.4, 1.2, cobbleMat],
    [-2.0, 3.3, -0.5, 2.2, 0.7, 2.6, grassMats],
    [2.0, 3.3, -0.5, 2.2, 0.7, 2.6, grassMats],
    [0, 3.3, -1.2, 2.0, 0.7, 1.2, grassMats],
  ];

  blocks.forEach(([x, y, z, w, h, d, mat], i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (i === 3) m.userData.isPrimaryTint = true;
    root.add(m);
  });

  // Glowing Lava & Soul-Crystal Cave Fissure in lower center-left
  const caveBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.9, 0.5),
    makePBR({ color: '#1c1917', roughness: 0.9 }),
  );
  caveBack.position.set(-0.6, 0.95, -0.75);
  const lavaGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.75, 0.35),
    makePBR({
      color: '#fb923c',
      emissive: '#f97316',
      emissiveIntensity: 1.5,
      roughness: 0.3,
    }),
  );
  lavaGlow.position.set(-0.85, 0.65, -0.35);
  const soulCrystal = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.7, 0.35),
    makePBR({
      color: '#67e8f9',
      emissive: '#06b6d4',
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );
  soulCrystal.position.set(-0.2, 0.55, -0.2);
  root.add(caveBack, lavaGlow, soulCrystal);

  // Animated Cascading Voxel Waterfall + Plunge Pool
  const waterTex = getVoxelBlockTexture('water', 1, 3);
  const waterFallMat = makePBR({
    color: '#bae6fd',
    map: waterTex,
    emissive: '#0284c7',
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.88,
    roughness: 0.12,
  });
  const fall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.3, 0.4), waterFallMat);
  fall.position.set(0.35, 1.8, -0.35);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 2.2), waterFallMat);
  pool.position.set(0.2, 0.14, 1.1);
  root.add(fall, pool);

  // Top Voxel Trees flanking the cliff top
  [-2.2, 2.2].forEach((tx) => {
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.45), barkMat);
    trunk.position.set(tx, 4.2, -0.6);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.5), leafMat);
    canopy.position.set(tx, 5.1, -0.6);
    root.add(trunk, canopy);
  });

  attachRig(root, { waterMeshes: [fall, pool] });
  return root;
}

// 2. FIERY EMBER BLOCK RING PORTAL (From Image 1 Bottom-Right)
export function createVoxelRingPortal(): THREE.Group {
  const root = new THREE.Group();
  const blockCount = 24;
  const ringRadius = 2.05;
  const centerY = 2.35;

  // Stone voxel pedestal base
  for (let x = -2; x <= 2; x++) {
    const baseCube = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.5, 1.1),
      voxelMat(Math.abs(x) === 2 ? 'cobble' : 'stone'),
    );
    baseCube.position.set(x * 0.72, 0.25, 0);
    root.add(baseCube);
  }

  // Ring of staggered glowing ember stone voxel cubes
  const outerMat = makePBR({
    color: '#fb923c',
    map: getVoxelBlockTexture('cobble'),
    emissive: '#f97316',
    emissiveIntensity: 1.15,
    roughness: 0.45,
  });
  const hotCoreMat = makePBR({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.8,
    roughness: 0.25,
  });

  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, centerY, 0);

  for (let i = 0; i < blockCount; i++) {
    const a = (i / blockCount) * Math.PI * 2;
    const jitter = (i % 3) * 0.08 - 0.08;
    const r = ringRadius + jitter;
    const size = 0.44 + (i % 2) * 0.1;
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(size, size, 0.56),
      i % 2 === 0 ? outerMat : hotCoreMat,
    );
    cube.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    cube.rotation.z = a;
    if (i === 0) cube.userData.isPrimaryTint = true;
    ringGroup.add(cube);

    // Extra inner ember voxel spark block
    if (i % 2 === 0) {
      const spark = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.36), hotCoreMat);
      spark.position.set(Math.cos(a + 0.12) * (r - 0.26), Math.sin(a + 0.12) * (r - 0.26), 0);
      spark.rotation.z = a;
      ringGroup.add(spark);
    }
  }
  root.add(ringGroup);

  // Subtle glowing inner halo ring
  const innerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius - 0.28, 0.06, 8, 32),
    makePBR({
      color: '#fde047',
      emissive: '#f97316',
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.78,
    }),
  );
  innerHalo.position.set(0, centerY, 0);
  root.add(innerHalo);

  attachRig(root, {
    spinMeshes: [{ mesh: ringGroup, speed: 0.28, axis: 'z' }],
  });
  return root;
}

// 3. VOXEL SUNSET CITADEL CASTLE (Distant Ridge Fortress from Image 1)
export function createVoxelCastle(): THREE.Group {
  const root = new THREE.Group();
  const stoneMat = voxelMat('stone');
  const cobbleMat = voxelMat('cobble');
  const roofMat = makePBR({ color: '#991b1b', roughness: 0.68 });
  const glowWinMat = makePBR({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  // Main Keep Wall
  const keep = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 2.8), stoneMat);
  keep.position.y = 1.6;
  keep.userData.isPrimaryTint = true;
  root.add(keep);

  // Arched Gatehouse Entrance
  const gate = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.5, 0.4),
    makePBR({ color: '#1c1917', roughness: 0.85 }),
  );
  gate.position.set(0, 0.75, 1.32);
  root.add(gate);

  // Central Tall Spire + 2 Flanking Corner Towers
  const towers: [number, number, number, number][] = [
    [0, 4.4, -0.2, 1.5],
    [-2.0, 2.9, 0.8, 1.15],
    [2.0, 2.9, 0.8, 1.15],
    [-2.0, 2.7, -1.0, 1.1],
    [2.0, 2.7, -1.0, 1.1],
  ];
  towers.forEach(([tx, th, tz, tw]) => {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), cobbleMat);
    shaft.position.set(tx, th * 0.5, tz);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.26, 0.35, tw + 0.26), stoneMat);
    crown.position.set(tx, th + 0.15, tz);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(tw * 0.72, 1.35, 4), roofMat);
    spire.rotation.y = Math.PI * 0.25;
    spire.position.set(tx, th + 0.95, tz);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.46, 0.12), glowWinMat);
    win.position.set(tx, th * 0.65, tz + tw * 0.51);
    root.add(shaft, crown, spire, win);
  });

  return root;
}

// 4. VOXEL OFF-ROAD ADVENTURE TRUCK (From Image 1 Town Road)
export function createVoxelTruck(): THREE.Group {
  const root = new THREE.Group();
  const bodyMat = makePBR({ color: '#92400e', roughness: 0.55 });
  const trimMat = makePBR({ color: '#334155', roughness: 0.7 });
  const glassMat = makeGlossy('#38bdf8', 0.12, 0.2);
  const wheelMat = makePBR({ color: '#18181b', roughness: 0.85 });
  const rimMat = makePBR({ color: '#cbd5e1', roughness: 0.35, metalness: 0.6 });
  const headlightMat = makePBR({
    color: '#fef08a',
    emissive: '#facc15',
    emissiveIntensity: 1.4,
  });

  // Blocky Chassis & Cargo Bed
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 2.85), bodyMat);
  chassis.position.y = 0.58;
  chassis.userData.isPrimaryTint = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.68, 1.15), bodyMat);
  cab.position.set(0, 1.18, 0.25);
  cab.userData.isPrimaryTint = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.44, 0.1), glassMat);
  windshield.position.set(0, 1.18, 0.83);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.1), trimMat);
  grille.position.set(0, 0.58, 1.44);
  root.add(chassis, cab, windshield, grille);

  [-0.5, 0.5].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), headlightMat);
    hl.position.set(hx, 0.62, 1.44);
    root.add(hl);
  });

  // 4 Blocky Spinning Wheels
  const wheels: THREE.Object3D[] = [];
  [
    [-0.74, 0.32, 0.88],
    [0.74, 0.32, 0.88],
    [-0.74, 0.32, -0.88],
    [0.74, 0.32, -0.88],
  ].forEach(([wx, wy, wz]) => {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 8), wheelMat);
    tire.rotation.z = Math.PI * 0.5;
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), rimMat);
    wPivot.add(tire, hub);
    root.add(wPivot);
    wheels.push(wPivot);
  });

  attachRig(root, { wheels });
  return root;
}

// 5. GLOWING PIXEL ENERGY SWORD (From Image 1 Cliff Heroes)
export function createVoxelGlowSword(): THREE.Group {
  const root = new THREE.Group();
  const glowMat = makePBR({
    color: '#67e8f9',
    emissive: '#22d3ee',
    emissiveIntensity: 1.5,
    roughness: 0.18,
  });
  const handleMat = makePBR({ color: '#78350f', roughness: 0.75 });
  const guardMat = makeGlossy('#eab308', 0.25, 0.72);

  // Pommel & Handle
  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.12), guardMat);
  pommel.position.y = 0.09;
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), handleMat);
  grip.position.y = 0.38;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.14), guardMat);
  guard.position.y = 0.64;
  root.add(pommel, grip, guard);

  // Stepped Pixel Glowing Blade
  for (let i = 0; i < 6; i++) {
    const w = i === 5 ? 0.14 : 0.22;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.08), glowMat);
    seg.position.y = 0.82 + i * 0.22;
    seg.userData.isPrimaryTint = true;
    root.add(seg);
  }
  return root;
}
