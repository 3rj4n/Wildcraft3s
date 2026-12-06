import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getBarkTexture, getWaterTexture } from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';

// 1. SAKURA CHERRY BLOSSOM TREE
export function createSakuraTree(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const barkMat = makePBR({ color: '#4a3525', map: getBarkTexture('#4a3525'), roughness: 0.9 });

  // Curved twisted main trunk
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.14, 0.75, 0.06),
    new THREE.Vector3(-0.08, 1.5, -0.05),
    new THREE.Vector3(0.1, 2.25, 0.04),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.2, 10, false), barkMat);
  root.add(trunk);

  // Flared roots & sculptural limbs
  [
    [0.55, 2.0, 0.25, -0.55],
    [-0.58, 2.1, -0.2, 0.62],
    [0.12, 2.25, -0.52, 0.45],
  ].forEach(([bx, by, bz, rz]) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.05, 8), barkMat);
    branch.position.set(bx * 0.65, by - 0.15, bz * 0.65);
    branch.rotation.z = rz;
    branch.rotation.x = bz * 0.7;
    root.add(branch);
  });

  const canopy = new THREE.Group();
  canopy.position.y = 2.65;
  const blossomMat = makePBR({ color: '#f9a8d4', roughness: 0.7 });
  const lightBlossomMat = makePBR({ color: '#fbcfe8', roughness: 0.68 });

  const puffs: [number, number, number, number, boolean][] = [
    [0, 0.42, 0, 0.96, true],
    [-0.85, 0.1, 0.25, 0.76, false],
    [0.88, 0.15, -0.2, 0.78, true],
    [0.15, 0.05, 0.78, 0.72, false],
    [-0.2, 0.12, -0.75, 0.74, true],
    [0.45, 0.55, 0.35, 0.58, false],
  ];
  puffs.forEach(([x, y, z, r, tint]) => {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      tint ? blossomMat : lightBlossomMat,
    );
    m.scale.set(1.15, 0.78, 1.15);
    m.position.set(x, y, z);
    if (tint) m.userData.isPrimaryTint = true;
    canopy.add(m);
  });

  // Scattered fallen petals at base
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 6), lightBlossomMat);
    petal.position.set(Math.cos(a) * (0.7 + (i % 3) * 0.35), 0.02, Math.sin(a) * (0.7 + (i % 2) * 0.3));
    root.add(petal);
  }

  root.add(canopy);
  rig.foliage?.push(canopy);
  attachRig(root, rig);
  return root;
}

// 2. WEEPING WILLOW TREE
export function createWillowTree(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const barkMat = makePBR({ color: '#5c4028', map: getBarkTexture('#5c4028'), roughness: 0.9 });
  const leafMat = makePBR({ color: '#65a30d', roughness: 0.74 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.44, 2.2, 12), barkMat);
  trunk.position.y = 1.1;
  root.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 2.55;

  const topDome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 12), leafMat);
  topDome.scale.set(1.2, 0.75, 1.2);
  topDome.userData.isPrimaryTint = true;
  crown.add(topDome);

  // Hanging weeping willow curtains
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const rad = 1.1 + (i % 2) * 0.28;
    const strand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.05, 1.75 + (i % 3) * 0.25, 7),
      leafMat,
    );
    strand.position.set(Math.cos(ang) * rad, -0.75, Math.sin(ang) * rad);
    strand.userData.isPrimaryTint = true;
    crown.add(strand);
    rig.foliage?.push(strand);
  }

  root.add(crown);
  rig.foliage?.push(crown);
  attachRig(root, rig);
  return root;
}

// 3. AUTUMN MAPLE TREE
export function createMapleTree(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const barkMat = makePBR({ color: '#4e3422', map: getBarkTexture('#4e3422'), roughness: 0.88 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 1.8, 12), barkMat);
  trunk.position.y = 0.9;
  root.add(trunk);

  [-1, 1].forEach((s) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.9, 8), barkMat);
    limb.position.set(s * 0.34, 1.65, 0);
    limb.rotation.z = -s * 0.58;
    root.add(limb);
  });

  const canopy = new THREE.Group();
  canopy.position.y = 2.45;
  const redMat = makePBR({ color: '#ea580c', roughness: 0.74 });
  const amberMat = makePBR({ color: '#f59e0b', roughness: 0.74 });
  const crimsonMat = makePBR({ color: '#dc2626', roughness: 0.74 });

  const puffs: [number, number, number, number, THREE.Material, boolean][] = [
    [0, 0.4, 0, 1.0, redMat, true],
    [-0.72, 0.02, 0.24, 0.78, amberMat, false],
    [0.74, 0.08, -0.22, 0.8, crimsonMat, false],
    [0.18, -0.04, 0.68, 0.74, redMat, true],
    [-0.2, 0.1, -0.68, 0.76, amberMat, false],
  ];
  puffs.forEach(([x, y, z, r, mat, tint]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    m.position.set(x, y, z);
    if (tint) m.userData.isPrimaryTint = true;
    canopy.add(m);
  });

  root.add(canopy);
  rig.foliage?.push(canopy);
  attachRig(root, rig);
  return root;
}

// 4. BAMBOO GROVE
export function createBambooGrove(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const stalkMat = makePBR({ color: '#4d7c0f', roughness: 0.55 });
  const nodeMat = makePBR({ color: '#365314', roughness: 0.68 });
  const leafMat = makePBR({ color: '#84cc16', roughness: 0.65, side: THREE.DoubleSide });

  const spots: [number, number, number, number][] = [
    [0, 0, 3.3, 0.09],
    [-0.42, 0.25, 2.8, 0.075],
    [0.44, -0.2, 3.05, 0.08],
    [-0.22, -0.38, 2.45, 0.07],
    [0.26, 0.36, 2.65, 0.075],
    [0.58, 0.28, 2.2, 0.065],
  ];

  spots.forEach(([sx, sz, h, r], idx) => {
    const stalkGroup = new THREE.Group();
    stalkGroup.position.set(sx, 0, sz);
    stalkGroup.rotation.z = ((idx % 3) - 1) * 0.04;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, h, 10), stalkMat);
    pole.position.y = h * 0.5;
    pole.userData.isPrimaryTint = true;
    stalkGroup.add(pole);

    const segs = 4;
    for (let s = 1; s < segs; s++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.016, 6, 12), nodeMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = (s / segs) * h;
      stalkGroup.add(ring);
    }

    // Feathery bamboo leaf sprays near top
    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + idx;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 4), leafMat);
      leaf.position.set(Math.cos(la) * 0.22, h - 0.35 + (l % 2) * 0.2, Math.sin(la) * 0.22);
      leaf.rotation.z = -Math.cos(la) * 1.1;
      leaf.rotation.x = Math.sin(la) * 1.1;
      stalkGroup.add(leaf);
    }

    root.add(stalkGroup);
    rig.foliage?.push(stalkGroup);
  });

  attachRig(root, rig);
  return root;
}

// 5. SAGUARO DESERT CACTUS
export function createCactus(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { foliage: [] };
  const cactusMat = makePBR({ color: '#15803d', roughness: 0.78 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 2.1, 6, 12), cactusMat);
  body.position.y = 1.3;
  body.userData.isPrimaryTint = true;
  root.add(body);

  // Curved left & right cactus arms
  const addArm = (side: -1 | 1, startY: number, reachY: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, startY, 0),
      new THREE.Vector3(side * 0.68, startY + 0.05, 0),
      new THREE.Vector3(side * 0.72, reachY, 0),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.16, 10, false), cactusMat);
    arm.userData.isPrimaryTint = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), cactusMat);
    cap.position.set(side * 0.72, reachY, 0);
    cap.userData.isPrimaryTint = true;
    root.add(arm, cap);
  };
  addArm(-1, 1.25, 1.95);
  addArm(1, 1.55, 2.25);

  // Blooming desert flower on top
  const bloom = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.15, 0),
    makePBR({ color: '#f43f5e', roughness: 0.5 }),
  );
  bloom.position.y = 2.68;
  root.add(bloom);

  rig.foliage?.push(root);
  attachRig(root, rig);
  return root;
}

// 6. KOI & LOTUS LANDSCAPE POND
export function createZenPond(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { waterMeshes: [] };
  const waterTex = getWaterTexture();
  const waterMat = makeGlossy('#0284c7', 0.12, 0.08);
  waterMat.map = waterTex;
  waterMat.transparent = true;
  waterMat.opacity = 0.88;

  const pondWater = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.65, 0.1, 32), waterMat);
  pondWater.scale.set(1.25, 1, 0.92);
  pondWater.position.y = 0.05;
  pondWater.userData.isPrimaryTint = true;
  root.add(pondWater);
  rig.waterMeshes?.push(pondWater);

  // Natural mossy shoreline stones encircling the pond
  const stoneMat = makePBR({ color: '#64748b', roughness: 0.88, flatShading: true });
  const mossStoneMat = makePBR({ color: '#52734d', roughness: 0.86, flatShading: true });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rx = Math.cos(a) * 3.18;
    const rz = Math.sin(a) * 2.36;
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.1, 0),
      i % 3 === 0 ? mossStoneMat : stoneMat,
    );
    rock.scale.set(1.2, 0.58, 1.0);
    rock.position.set(rx, 0.12, rz);
    rock.rotation.y = a * 1.7;
    root.add(rock);
  }

  // Lily pads + glowing pink lotus flowers
  const padMat = makePBR({ color: '#65a30d', roughness: 0.65 });
  const lotusMat = makePBR({ color: '#f472b6', roughness: 0.45 });
  [
    [-1.1, 0.45, true],
    [0.95, -0.5, true],
    [0.25, 1.05, false],
    [-0.45, -0.95, false],
  ].forEach(([lx, lz, hasLotus]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 16), padMat);
    pad.position.set(lx as number, 0.105, lz as number);
    root.add(pad);
    if (hasLotus) {
      const lotus = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), lotusMat);
      lotus.scale.set(1.1, 0.75, 1.1);
      lotus.position.set(lx as number, 0.18, lz as number);
      root.add(lotus);
    }
  });

  // Cattail reeds along the back bank
  const reedMat = makePBR({ color: '#4d7c0f', roughness: 0.75 });
  const cattailTip = makePBR({ color: '#78350f', roughness: 0.85 });
  [-2.6, -2.35, 2.4, 2.65].forEach((rx, idx) => {
    const rz = idx < 2 ? -1.45 : -1.2;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.15, 6), reedMat);
    stalk.position.set(rx, 0.58, rz);
    const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 4, 6), cattailTip);
    tip.position.set(rx, 1.08, rz);
    root.add(stalk, tip);
  });

  root.userData.skipGroundSnap = true;
  attachRig(root, rig);
  return root;
}

// 7. MEANDERING WINDING RIVER
export function createWindingRiver(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { waterMeshes: [] };
  const waterTex = getWaterTexture();
  const waterMat = makeGlossy('#0284c7', 0.14, 0.08);
  waterMat.map = waterTex;
  waterMat.transparent = true;
  waterMat.opacity = 0.88;

  // Build S-curved ribbon path along Z (-5.5 to +5.5)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.4, 0, -5.5),
    new THREE.Vector3(1.1, 0, -2.0),
    new THREE.Vector3(-1.1, 0, 2.0),
    new THREE.Vector3(1.4, 0, 5.5),
  ]);

  // Wide flattened tube geometry for water channel
  const riverGeo = new THREE.TubeGeometry(curve, 36, 1.35, 10, false);
  riverGeo.scale(1, 0.04, 1);
  const waterMesh = new THREE.Mesh(riverGeo, waterMat);
  waterMesh.position.y = 0.04;
  waterMesh.userData.isPrimaryTint = true;
  root.add(waterMesh);
  rig.waterMeshes?.push(waterMesh);

  // Sandy/grassy banks flanking both sides of the curve
  const bankMat = makePBR({ color: '#b59a6a', roughness: 0.9 });
  const rockMat = makePBR({ color: '#78716c', roughness: 0.88, flatShading: true });
  const pts = curve.getPoints(18);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const tan = curve.getTangent(i / (pts.length - 1));
    const normX = -tan.z;
    const normZ = tan.x;
    [-1, 1].forEach((side) => {
      const bank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.14, 10), bankMat);
      bank.position.set(p.x + normX * 1.55 * side, 0.05, p.z + normZ * 1.55 * side);
      root.add(bank);
      if (i % 3 === 0) {
        const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), rockMat);
        pebble.scale.set(1.2, 0.65, 1.1);
        pebble.position.set(p.x + normX * 1.48 * side, 0.14, p.z + normZ * 1.48 * side);
        root.add(pebble);
      }
    });
  }

  root.userData.skipGroundSnap = true;
  attachRig(root, rig);
  return root;
}

// 8. TERRACED CANYON STREAM
export function createCanyonStream(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { waterMeshes: [] };
  const cliffMat = makePBR({ color: '#78716c', roughness: 0.9, flatShading: true });
  const mossMat = makePBR({ color: '#4d7c0f', roughness: 0.85 });
  const waterTex = getWaterTexture();
  const waterMat = makeGlossy('#38bdf8', 0.14, 0.08);
  waterMat.map = waterTex;
  waterMat.transparent = true;
  waterMat.opacity = 0.88;

  // Upper rocky terrace + pool
  const upperRock = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 2.2), cliffMat);
  upperRock.position.set(0, 0.55, -1.5);
  root.add(upperRock);

  const upperPool = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.3, 0.1, 20), waterMat);
  upperPool.position.set(0, 1.11, -1.4);
  upperPool.userData.isPrimaryTint = true;
  root.add(upperPool);
  rig.waterMeshes?.push(upperPool);

  // Cascading rapid sheet
  const cascade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 0.18), waterMat);
  cascade.position.set(0, 0.58, -0.35);
  cascade.rotation.x = 0.22;
  root.add(cascade);
  rig.waterMeshes?.push(cascade);

  // Lower stream basin + stepping stones
  const lowerStream = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.75, 0.09, 24), waterMat);
  lowerStream.scale.set(1.15, 1, 1.35);
  lowerStream.position.set(0, 0.045, 1.35);
  lowerStream.userData.isPrimaryTint = true;
  root.add(lowerStream);
  rig.waterMeshes?.push(lowerStream);

  [-0.45, 0.15, 0.65].forEach((sx, i) => {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 8), cliffMat);
    stone.position.set(sx, 0.08, 1.2 + (i % 2) * 0.35);
    root.add(stone);
  });

  // Mossy boulders
  [
    [-1.55, 0.6, -0.6],
    [1.6, 0.55, -0.5],
    [-1.7, 0.25, 1.4],
    [1.7, 0.25, 1.6],
  ].forEach(([bx, by, bz]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), mossMat);
    b.position.set(bx, by, bz);
    root.add(b);
  });

  attachRig(root, rig);
  return root;
}
