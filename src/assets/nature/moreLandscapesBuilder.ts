import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getRobloxStudTexture, getWaterTexture } from '../../engine/textures';
import { attachRig } from '../rigHelpers';

// 1. RED ROCK CANYON MESA & ARCH
export function createRedRockMesa(): THREE.Group {
  const root = new THREE.Group();
  const terraMat = makePBR({ color: '#c2410c', roughness: 0.88, flatShading: true });
  const clayMat = makePBR({ color: '#9a3412', roughness: 0.9, flatShading: true });
  const sandMat = makePBR({ color: '#eab308', roughness: 0.92 });

  const tiers: [number, number, number][] = [
    [3.4, 1.1, 2.8],
    [2.6, 0.9, 2.2],
    [1.8, 0.8, 1.5],
  ];
  let curY = 0;
  tiers.forEach(([r, h], idx) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.85, r, h, 8),
      idx % 2 === 0 ? terraMat : clayMat,
    );
    m.position.set(-0.8, curY + h * 0.5, 0);
    if (idx === 0) m.userData.isPrimaryTint = true;
    root.add(m);
    curY += h;
  });

  // Natural Sandstone Arch on +X Side
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.36, 7, 16, Math.PI),
    terraMat,
  );
  arch.position.set(1.8, 0.1, 0.3);
  const sandBase = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.18, 16), sandMat);
  sandBase.position.y = 0.09;
  root.add(arch, sandBase);
  return root;
}

// 2. TROPICAL CORAL BEACH COVE
export function createCoralBeachCove(): THREE.Group {
  const root = new THREE.Group();
  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.5, 0.35, 18),
    makePBR({ color: '#fde68a', roughness: 0.9 }),
  );
  sand.position.set(-0.5, 0.18, -0.4);
  sand.userData.isPrimaryTint = true;

  const waterMat = makePBR({
    color: '#06b6d4',
    map: getWaterTexture(),
    transparent: true,
    opacity: 0.85,
    roughness: 0.12,
  });
  const lagoon = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.16, 18), waterMat);
  lagoon.position.set(0.9, 0.09, 0.8);

  // Coral Starfish & Sea Stones + Tilted Palm
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 2.8, 8),
    makePBR({ color: '#78350f', roughness: 0.85 }),
  );
  trunk.position.set(-2.0, 1.4, -1.2);
  trunk.rotation.z = -0.25;
  const crown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 0),
    makePBR({ color: '#16a34a', roughness: 0.72 }),
  );
  crown.scale.set(1.4, 0.45, 1.4);
  crown.position.set(-1.65, 2.75, -1.2);
  const coral = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.35, 0),
    makePBR({ color: '#f43f5e', roughness: 0.6 }),
  );
  coral.position.set(1.4, 0.25, 1.1);
  root.add(sand, lagoon, trunk, crown, coral);

  attachRig(root, { waterMeshes: [lagoon] });
  return root;
}

// 3. GLOWING CRYSTAL GROTTO CAVERN
export function createCrystalCavern(): THREE.Group {
  const root = new THREE.Group();
  const rockMat = makePBR({ color: '#334155', roughness: 0.88, flatShading: true });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 0.3, 12), rockMat);
  base.position.y = 0.15;

  // Cave Arch Overhang
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(2.3, 0.75, 7, 14, Math.PI),
    rockMat,
  );
  arch.position.set(0, 0.2, -0.5);
  root.add(base, arch);

  // Luminous Crystal Shards
  const palette = ['#a855f7', '#22d3ee', '#34d399', '#e879f9'];
  for (let i = 0; i < 9; i++) {
    const col = palette[i % palette.length];
    const h = 0.75 + (i % 3) * 0.48;
    const shard = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, h, 5),
      makePBR({
        color: col,
        emissive: col,
        emissiveIntensity: 0.9,
        roughness: 0.15,
      }),
    );
    const ang = (i / 9) * Math.PI * 2;
    const r = 0.7 + (i % 2) * 0.85;
    shard.position.set(Math.cos(ang) * r, h * 0.45 + 0.2, Math.sin(ang) * r - 0.3);
    shard.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.22;
    if (i === 0) shard.userData.isPrimaryTint = true;
    root.add(shard);
  }
  return root;
}

// 4. FROZEN GLACIER LAKE
export function createFrozenGlacierLake(): THREE.Group {
  const root = new THREE.Group();
  const snowMat = makePBR({ color: '#f1f5f9', roughness: 0.78 });
  const iceMat = makeGlossy('#7dd3fc', 0.08, 0.15);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 0.24, 16), snowMat);
  rim.position.y = 0.12;
  const ice = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.28, 16), iceMat);
  ice.position.y = 0.14;
  ice.userData.isPrimaryTint = true;
  root.add(rim, ice);

  // Iceberg Crystal Spires + Frosted Pine
  [-2.6, 2.7].forEach((ix, idx) => {
    const berg = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 1.85, 5),
      makeGlossy('#bae6fd', 0.1, 0.1),
    );
    berg.position.set(ix, 0.9, idx === 0 ? -1.4 : -1.2);
    root.add(berg);
  });
  return root;
}

// 5. AUTUMN MAPLE PARK GROVE
export function createAutumnParkGrove(): THREE.Group {
  const root = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.6, 0.26, 16),
    makePBR({ color: '#ca8a04', roughness: 0.9 }),
  );
  ground.position.y = 0.13;
  const path = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.3, 6.2),
    makePBR({ color: '#9a6539', roughness: 0.8 }),
  );
  path.position.y = 0.16;
  root.add(ground, path);

  const foliage: THREE.Object3D[] = [];
  const leafPalette = ['#ea580c', '#dc2626', '#f59e0b'];
  [
    [-2.1, -1.6],
    [2.1, -1.4],
    [-2.2, 1.5],
  ].forEach(([tx, tz], i) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, 1.7, 8),
      makePBR({ color: '#451a03', roughness: 0.85 }),
    );
    trunk.position.set(tx, 0.95, tz);
    const canopy = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95, 1),
      makePBR({ color: leafPalette[i % leafPalette.length], roughness: 0.72 }),
    );
    canopy.position.set(tx, 2.25, tz);
    if (i === 0) canopy.userData.isPrimaryTint = true;
    root.add(trunk, canopy);
    foliage.push(canopy);
  });

  attachRig(root, { foliage });
  return root;
}

// 6. MULTI-TIER EMERALD WATERFALL CASCADES
export function createTerracedWaterfallPool(): THREE.Group {
  const root = new THREE.Group();
  const stoneMat = makePBR({ color: '#64748b', roughness: 0.85, flatShading: true });
  const mossMat = makePBR({ color: '#4d7c0f', roughness: 0.82 });
  const waterMat = makePBR({
    color: '#38bdf8',
    map: getWaterTexture(),
    transparent: true,
    opacity: 0.85,
    roughness: 0.12,
  });

  // 2 Stepped Stone Terraces
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 1.4, 10), stoneMat);
  tier1.position.set(0, 0.7, -1.6);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 1.2, 10), stoneMat);
  tier2.position.set(0, 1.9, -2.0);
  const mossCap = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.18, 10), mossMat);
  mossCap.position.set(0, 2.52, -2.0);

  // Waterfall Ribbon + Lower Basin
  const fall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 0.28), waterMat);
  fall.position.set(0, 1.35, -0.5);
  fall.rotation.x = 0.2;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.2, 0.22, 16), waterMat);
  basin.position.set(0, 0.12, 0.8);
  basin.userData.isPrimaryTint = true;

  root.add(tier1, tier2, mossCap, fall, basin);
  attachRig(root, { waterMeshes: [fall, basin] });
  return root;
}

// 7. FLOWERING LAVENDER VALLEY MEADOW
export function createLavenderMeadow(): THREE.Group {
  const root = new THREE.Group();
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    makePBR({ color: '#4d7c0f', roughness: 0.88 }),
  );
  hill.scale.set(1.1, 0.35, 1.0);
  root.add(hill);

  const foliage: THREE.Object3D[] = [];
  const bloomMat = makePBR({ color: '#a855f7', roughness: 0.7 });
  for (let row = -2; row <= 2; row++) {
    for (let col = -3; col <= 3; col++) {
      const bush = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), bloomMat);
      bush.position.set(col * 0.85, 0.52 - Math.abs(row) * 0.08, row * 0.9);
      if (row === 0 && col === 0) bush.userData.isPrimaryTint = true;
      root.add(bush);
      foliage.push(bush);
    }
  }
  attachRig(root, { foliage });
  return root;
}

// 8. FLOATING SKY ISLAND (with waterfall & oak tree)
export function createFloatingSkyIsland(): THREE.Group {
  const root = new THREE.Group();
  const rock = new THREE.Mesh(
    new THREE.ConeGeometry(2.8, 3.0, 8),
    makePBR({ color: '#78716c', roughness: 0.88, flatShading: true }),
  );
  rock.rotation.x = Math.PI;
  rock.position.y = 2.0;

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.9, 2.8, 0.45, 10),
    makePBR({ color: '#22c55e', roughness: 0.82 }),
  );
  grass.position.y = 3.65;
  grass.userData.isPrimaryTint = true;

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 1.3, 8),
    makePBR({ color: '#78350f', roughness: 0.85 }),
  );
  trunk.position.set(-0.8, 4.4, -0.4);
  const canopy = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.0, 1),
    makePBR({ color: '#16a34a', roughness: 0.72 }),
  );
  canopy.position.set(-0.8, 5.4, -0.4);

  const waterMat = makePBR({
    color: '#38bdf8',
    map: getWaterTexture(),
    transparent: true,
    opacity: 0.85,
  });
  const skyFall = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.6, 0.2), waterMat);
  skyFall.position.set(1.2, 1.9, 1.75);

  root.add(rock, grass, trunk, canopy, skyFall);
  attachRig(root, { waterMeshes: [skyFall], foliage: [canopy] });
  return root;
}

// 9. MOLTEN LAVA CALDERA
export function createLavaCaldera(): THREE.Group {
  const root = new THREE.Group();
  const basaltMat = makePBR({ color: '#1c1917', roughness: 0.9, flatShading: true });
  const craterRim = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.85, 7, 14), basaltMat);
  craterRim.rotation.x = Math.PI * 0.5;
  craterRim.position.y = 0.55;

  const magmaPool = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.4, 0.35, 14),
    makePBR({
      color: '#f97316',
      emissive: '#ea580c',
      emissiveIntensity: 1.5,
      roughness: 0.3,
    }),
  );
  magmaPool.position.y = 0.35;
  magmaPool.userData.isPrimaryTint = true;
  root.add(craterRim, magmaPool);

  const flameMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.85, 5),
      makePBR({ color: '#fde047', emissive: '#f97316', emissiveIntensity: 1.6 }),
    );
    const a = (i / 4) * Math.PI * 2;
    fl.position.set(Math.cos(a) * 0.9, 0.75, Math.sin(a) * 0.9);
    root.add(fl);
    flameMeshes.push(fl);
  }

  attachRig(root, { flameMeshes });
  return root;
}

// 10. ROBLOX-STYLE STUDDED CITY PARK PLAZA
export function createBloxCityPark(): THREE.Group {
  const root = new THREE.Group();
  const grassPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.24, 7.2),
    makePBR({
      color: '#ffffff',
      map: getRobloxStudTexture('#22c55e', 10, 10),
      roughness: 0.32,
    }),
  );
  grassPlaza.position.y = 0.12;
  grassPlaza.userData.isPrimaryTint = true;

  const stoneBasin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.6, 0.45, 12),
    makePBR({
      color: '#ffffff',
      map: getRobloxStudTexture('#94a3b8', 4, 2),
      roughness: 0.35,
    }),
  );
  stoneBasin.position.y = 0.42;

  const waterMat = makePBR({
    color: '#38bdf8',
    map: getWaterTexture(),
    transparent: true,
    opacity: 0.85,
  });
  const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 12), waterMat);
  fountainWater.position.y = 0.65;
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.1, 10), waterMat);
  spout.position.y = 1.1;

  // Studded Park Benches
  const benchMat = makePBR({ color: '#78350f', roughness: 0.5 });
  [-2.4, 2.4].forEach((bx) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 1.6), benchMat);
    b.position.set(bx, 0.42, 0);
    root.add(b);
  });

  root.add(grassPlaza, stoneBasin, fountainWater, spout);
  attachRig(root, { waterMeshes: [fountainWater, spout] });
  return root;
}
