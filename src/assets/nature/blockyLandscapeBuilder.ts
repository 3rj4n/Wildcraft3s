import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import {
  getPortalVortexTexture,
  getRobloxSpawnTexture,
  getRobloxStudTexture,
  getVoxelBlockTexture,
  VoxelBlockKind,
} from '../../engine/textures';
import { attachRig } from '../rigHelpers';

function makeStudMat(hex: string, rx = 4, ry = 4, roughness = 0.28) {
  return makePBR({
    color: '#ffffff',
    map: getRobloxStudTexture(hex, rx, ry),
    roughness,
    metalness: 0.05,
  });
}

function makeVoxelCubeMat(kind: VoxelBlockKind, rx = 1, ry = 1) {
  return makePBR({
    color: '#ffffff',
    map: getVoxelBlockTexture(kind, rx, ry),
    roughness: 0.78,
    metalness: 0.02,
  });
}

function addVoxelGrassBlock(parent: THREE.Object3D, x: number, y: number, z: number, snow = false) {
  const topMat = makeVoxelCubeMat(snow ? 'snow_top' : 'grass_top');
  const sideMat = makeVoxelCubeMat(snow ? 'snow_side' : 'grass_side');
  const botMat = makeVoxelCubeMat('dirt');
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [
    sideMat,
    sideMat,
    topMat,
    botMat,
    sideMat,
    sideMat,
  ]);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// 1. ROBLOX STUDDED BASEPLATE
export function createRobloxBaseplate(): THREE.Group {
  const root = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.35, 8),
    makeStudMat('#22c55e', 12, 12),
  );
  base.position.y = 0.175;
  base.userData.isPrimaryTint = true;
  root.add(base);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(8.3, 0.22, 8.3),
    makeStudMat('#64748b', 12, 1),
  );
  trim.position.y = 0.11;
  root.add(trim);

  // Corner brick pillars
  const pillarMat = makeGlossy('#eab308', 0.25, 0.1);
  [
    [-3.7, -3.7],
    [3.7, -3.7],
    [-3.7, 3.7],
    [3.7, 3.7],
  ].forEach(([cx, cz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), pillarMat);
    p.position.set(cx, 0.55, cz);
    root.add(p);
  });

  return root;
}

// 2. ROBLOX OBBY PARKOUR STAGE (with rotating spinner hazard)
export function createRobloxObbyStage(): THREE.Group {
  const root = new THREE.Group();
  const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#0ea5e9', '#a855f7'];
  const platforms: [number, number, number, number, number][] = [
    [-3.2, 0.3, 0, 1.8, 1.8],
    [-1.4, 0.9, -0.5, 1.5, 1.5],
    [0.5, 1.5, 0.3, 1.6, 1.6],
    [2.3, 2.0, -0.2, 1.6, 1.6],
    [4.0, 2.5, 0.2, 2.0, 2.0],
  ];

  platforms.forEach(([px, py, pz, pw, pd], idx) => {
    const plat = new THREE.Mesh(
      new THREE.BoxGeometry(pw, 0.32, pd),
      makeStudMat(colors[idx % colors.length], 3, 3),
    );
    plat.position.set(px, py, pz);
    if (idx === 0) plat.userData.isPrimaryTint = true;
    root.add(plat);
  });

  // Spinning Neon Kill-Bar on center platform
  const spinnerHub = new THREE.Group();
  spinnerHub.position.set(0.5, 1.82, 0.3);
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 1.7, 12),
    makePBR({
      color: '#ff2a55',
      emissive: '#ef4444',
      emissiveIntensity: 1.3,
      roughness: 0.2,
    }),
  );
  bar.rotation.z = Math.PI * 0.5;
  spinnerHub.add(bar);
  root.add(spinnerHub);

  // Checkpoint flag on top platform
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.6, 10),
    makeGlossy('#e2e8f0', 0.2, 0.7),
  );
  pole.position.set(4.5, 3.4, 0.7);
  const flag = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.4, 0.05),
    makePBR({ color: '#4ade80', emissive: '#22c55e', emissiveIntensity: 0.6 }),
  );
  flag.position.set(4.2, 4.0, 0.7);
  root.add(pole, flag);

  attachRig(root, {
    spinMeshes: [{ mesh: spinnerHub, speed: 2.2, axis: 'y' }],
  });
  return root;
}

// 3. ROBLOX SPAWN LOCATION PAD
export function createRobloxSpawnPad(): THREE.Group {
  const root = new THREE.Group();
  const sideMat = makeGlossy('#475569', 0.35, 0.25);
  const topMat = makePBR({
    color: '#ffffff',
    map: getRobloxSpawnTexture(),
    roughness: 0.25,
    metalness: 0.15,
  });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.8), [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  pad.position.y = 0.12;
  pad.userData.isPrimaryTint = true;
  root.add(pad);

  // Glowing rotating checkpoint ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.05, 8, 24),
    makePBR({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.1 }),
  );
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.32;
  root.add(ring);

  attachRig(root, {
    spinMeshes: [{ mesh: ring, speed: 1.0, axis: 'y' }],
  });
  return root;
}

// 4. ROBLOX STUDDED ISLAND CLIFF
export function createRobloxIslandCliff(): THREE.Group {
  const root = new THREE.Group();
  const grass = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.5, 5.5),
    makeStudMat('#22c55e', 8, 8),
  );
  grass.position.y = 2.0;
  grass.userData.isPrimaryTint = true;
  root.add(grass);

  const rock = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.8, 5.2),
    makeStudMat('#78716c', 8, 3),
  );
  rock.position.y = 0.9;
  root.add(rock);

  // Stepped brick ramp on +Z side
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.45, 0.65),
      makeStudMat('#a8a29e', 3, 1),
    );
    step.position.set(0, 0.22 + i * 0.45, 3.8 - i * 0.55);
    root.add(step);
  }

  return root;
}

// 5. ROBLOX TYCOON STARTER PLOT
export function createRobloxTycoonPlot(): THREE.Group {
  const root = new THREE.Group();
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(6, 0.2, 5),
    makeStudMat('#334155', 10, 8),
  );
  floor.position.y = 0.1;
  root.add(floor);

  // Conveyor belt
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.25, 1.1),
    makeStudMat('#18181b', 8, 2),
  );
  belt.position.set(-0.3, 0.32, 0);
  root.add(belt);

  // Dropper arch
  const dropperMat = makeGlossy('#0284c7', 0.25, 0.3);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.0, 0.45), dropperMat);
  post.position.set(-2.0, 1.1, -0.7);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 1.1), dropperMat);
  arm.position.set(-1.7, 1.9, -0.2);
  arm.userData.isPrimaryTint = true;
  root.add(post, arm);

  // Cash collector pad
  const btn = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.18, 1.3),
    makePBR({ color: '#4ade80', emissive: '#22c55e', emissiveIntensity: 0.8 }),
  );
  btn.position.set(2.0, 0.28, 1.4);
  root.add(btn);

  return root;
}

// 6. ROBLOX STUDDED BLOCK TREE
export function createRobloxStudTree(): THREE.Group {
  const root = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 2.4, 0.75),
    makeStudMat('#78350f', 2, 4),
  );
  trunk.position.y = 1.2;
  root.add(trunk);

  const canopyA = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.2, 2.6),
    makeStudMat('#16a34a', 5, 5),
  );
  canopyA.position.y = 2.9;
  canopyA.userData.isPrimaryTint = true;

  const canopyB = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.9, 1.8),
    makeStudMat('#22c55e', 4, 4),
  );
  canopyB.position.y = 3.9;
  canopyB.userData.isPrimaryTint = true;
  root.add(canopyA, canopyB);
  return root;
}

// 7. MINECRAFT VOXEL TERRAIN CHUNK
export function createVoxelTerrainChunk(): THREE.Group {
  const root = new THREE.Group();
  const stoneMat = makeVoxelCubeMat('stone');
  const oreMat = makeVoxelCubeMat('diamond_ore');
  const cobbleMat = makeVoxelCubeMat('cobble');

  // Bottom 5x5 stone layer with diamond ore pockets
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      const isOre = (x === 2 && z === 1) || (x === -1 && z === 2);
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        isOre ? oreMat : stoneMat,
      );
      b.position.set(x, 0.5, z);
      root.add(b);
    }
  }

  // Mid grass layer + stepped hill
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      if (x === 0 && z >= 0) {
        const path = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), cobbleMat);
        path.position.set(x, 1.5, z);
        root.add(path);
      } else {
        const g = addVoxelGrassBlock(root, x, 1.5, z);
        if (x === 0 && z === -2) g.userData.isPrimaryTint = true;
      }
      if (x <= -1 && z <= -1) {
        addVoxelGrassBlock(root, x, 2.5, z);
      }
    }
  }
  addVoxelGrassBlock(root, -2, 3.5, -2);
  return root;
}

// 8. MINECRAFT VOXEL OAK TREE
export function createVoxelOakTree(): THREE.Group {
  const root = new THREE.Group();
  const barkMat = makeVoxelCubeMat('oak_bark');
  const leafMat = makeVoxelCubeMat('oak_leaves');

  for (let y = 0; y < 4; y++) {
    const log = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), barkMat);
    log.position.set(0, 0.425 + y * 0.85, 0);
    root.add(log);
  }

  const layers: [number, number][] = [
    [2.95, 2],
    [3.8, 2],
    [4.65, 1],
  ];
  layers.forEach(([ly, r]) => {
    for (let x = -r; x <= r; x++) {
      for (let z = -r; z <= r; z++) {
        if (Math.abs(x) === r && Math.abs(z) === r && ly > 3.5) continue;
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), leafMat);
        leaf.position.set(x * 0.85, ly, z * 0.85);
        leaf.userData.isPrimaryTint = true;
        root.add(leaf);
      }
    }
  });
  return root;
}

// 9. MINECRAFT VOXEL CHERRY BLOSSOM TREE
export function createVoxelCherryTree(): THREE.Group {
  const root = new THREE.Group();
  const barkMat = makeVoxelCubeMat('oak_bark');
  const blossomMat = makeVoxelCubeMat('cherry_leaves');

  const trunkPts: [number, number, number][] = [
    [0, 0.4, 0],
    [0, 1.2, 0],
    [0.4, 2.0, 0],
    [0.8, 2.8, 0.2],
  ];
  trunkPts.forEach(([x, y, z]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), barkMat);
    b.position.set(x, y, z);
    root.add(b);
  });

  for (let x = -1; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      for (let y = 0; y <= 1; y++) {
        if (y === 1 && (Math.abs(x) === 2 || Math.abs(z) === 2)) continue;
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), blossomMat);
        leaf.position.set(0.4 + x * 0.8, 3.4 + y * 0.8, z * 0.8);
        leaf.userData.isPrimaryTint = true;
        root.add(leaf);
      }
    }
  }
  return root;
}

// 10. MINECRAFT VOXEL VILLAGER HOUSE
export function createVoxelVillageHouse(): THREE.Group {
  const root = new THREE.Group();
  const cobbleMat = makeVoxelCubeMat('cobble', 3, 1);
  const plankMat = makeVoxelCubeMat('planks', 2, 2);
  const barkMat = makeVoxelCubeMat('oak_bark', 1, 2);

  // Foundation
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 4.2), cobbleMat);
  base.position.y = 0.3;
  root.add(base);

  // Timber Plank Walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 3.8), plankMat);
  walls.position.y = 1.7;
  walls.userData.isPrimaryTint = true;
  root.add(walls);

  // Corner oak logs
  [
    [-1.85, -1.85],
    [1.85, -1.85],
    [-1.85, 1.85],
    [1.85, 1.85],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.3, 0.45), barkMat);
    col.position.set(cx, 1.7, cz);
    root.add(col);
  });

  // Stepped Voxel Roof
  for (let i = 0; i < 3; i++) {
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(4.5 - i * 1.1, 0.55, 4.5 - i * 0.5),
      cobbleMat,
    );
    tier.position.y = 3.05 + i * 0.55;
    root.add(tier);
  }

  // Oak door & glowing window panes
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.5, 0.14),
    makePBR({ color: '#451a03', roughness: 0.8 }),
  );
  door.position.set(0, 1.35, 1.92);
  const winMat = makePBR({
    color: '#bae6fd',
    emissive: '#fde047',
    emissiveIntensity: 0.4,
    roughness: 0.15,
  });
  [-1.05, 1.05].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.14), winMat);
    w.position.set(wx, 1.8, 1.92);
    root.add(w);
  });
  root.add(door);
  return root;
}

// 11. MINECRAFT VOXEL NETHER PORTAL
export function createVoxelNetherPortal(): THREE.Group {
  const root = new THREE.Group();
  const obsMat = makeVoxelCubeMat('obsidian');

  // Obsidian portal frame (4 wide x 5 tall voxel cubes)
  for (let x = -1.5; x <= 1.5; x += 1) {
    for (let y = 0; y < 5; y++) {
      if (y > 0 && y < 4 && Math.abs(x) < 1) continue;
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.98, 0.98), obsMat);
      cube.position.set(x, 0.5 + y, 0);
      root.add(cube);
    }
  }

  const vortexMat = makePBR({
    color: '#e879f9',
    map: getPortalVortexTexture(),
    emissive: '#9333ea',
    emissiveIntensity: 1.1,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const vortex = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.0), vortexMat);
  vortex.position.set(0, 2.5, 0);
  vortex.userData.isPrimaryTint = true;
  root.add(vortex);

  attachRig(root, {
    spinMeshes: [{ mesh: vortex, speed: 1.8, axis: 'z' }],
  });
  return root;
}

// 12. MINECRAFT VOXEL SNOW MOUNTAIN PEAK
export function createVoxelMountainPeak(): THREE.Group {
  const root = new THREE.Group();
  const stoneMat = makeVoxelCubeMat('stone');
  const oreMat = makeVoxelCubeMat('diamond_ore');

  // 5x5 base stone -> 3x3 mid snow-grass -> 1x1 summit snow
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        x === 2 && z === 0 ? oreMat : stoneMat,
      );
      m.position.set(x, 0.5, z);
      root.add(m);
      if (Math.abs(x) <= 1 && Math.abs(z) <= 1) {
        addVoxelGrassBlock(root, x, 1.5, z, true);
      }
    }
  }
  addVoxelGrassBlock(root, 0, 2.5, 0, true);
  addVoxelGrassBlock(root, -1, 2.5, 0, true);
  const top = addVoxelGrassBlock(root, 0, 3.5, 0, true);
  top.userData.isPrimaryTint = true;
  return root;
}

// 13. MINECRAFT VOXEL POND OASIS
export function createVoxelPondOasis(): THREE.Group {
  const root = new THREE.Group();
  const sandMat = makeVoxelCubeMat('sand');
  const waterMat = makePBR({
    color: '#ffffff',
    map: getVoxelBlockTexture('water'),
    transparent: true,
    opacity: 0.85,
    roughness: 0.12,
  });
  const waterMeshes: THREE.Mesh[] = [];

  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      const isCenter = Math.abs(x) <= 1 && Math.abs(z) <= 1;
      if (isCenter) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1, 0.72, 1), waterMat);
        w.position.set(x, 0.36, z);
        w.userData.isPrimaryTint = true;
        root.add(w);
        waterMeshes.push(w);
      } else {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(1, 0.85, 1), sandMat);
        rim.position.set(x, 0.425, z);
        root.add(rim);
      }
    }
  }

  // Lily pad + sugarcane reed
  const lily = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.08, 0.65),
    makeVoxelCubeMat('grass_top'),
  );
  lily.position.set(0.3, 0.76, 0.2);
  root.add(lily);

  for (let r = 0; r < 3; r++) {
    const cane = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.65, 0.22),
      makeVoxelCubeMat('oak_leaves'),
    );
    cane.position.set(-1.9, 1.15 + r * 0.65, 1.8);
    root.add(cane);
  }

  attachRig(root, { waterMeshes });
  return root;
}
