import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { getPortalVortexTexture } from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';

// 1. DRAGONBANE RPG BROADSWORD
export function createRpgSword(): THREE.Group {
  const root = new THREE.Group();
  const steel = makeGlossy('#e2e8f0', 0.16, 0.9);
  const gold = makeGlossy('#eab308', 0.22, 0.85);
  const gripMat = makePBR({ color: '#78350f', roughness: 0.75 });

  // Double-edged diamond cross-section blade
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 0.045), steel);
  blade.position.y = 1.25;
  blade.userData.isPrimaryTint = true;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.34, 4), steel);
  tip.rotation.y = Math.PI / 4;
  tip.scale.set(1, 1, 0.28);
  tip.position.y = 2.18;
  tip.userData.isPrimaryTint = true;

  // Glowing arcane fuller groove
  const fuller = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 1.15, 0.055),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.0 }),
  );
  fuller.position.y = 1.15;

  // Ornate Crossguard, Leather Grip & Ruby Pommel
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.12), gold);
  guard.position.y = 0.46;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.36, 12), gripMat);
  grip.position.y = 0.24;
  const pommel = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    makeGlossy('#ef4444', 0.15, 0.4),
  );
  pommel.position.y = 0.04;

  root.add(blade, tip, fuller, guard, grip, pommel);
  attachRig(root, {});
  return root;
}

// 2. SAMURAI KATANA
export function createRpgKatana(): THREE.Group {
  const root = new THREE.Group();
  const steel = makeGlossy('#f1f5f9', 0.14, 0.92);
  const gold = makeGlossy('#f59e0b', 0.22, 0.86);
  const hiltMat = makePBR({ color: '#1e1b4b', roughness: 0.75 });

  // Slightly curved katana blade
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.48, 0),
    new THREE.Vector3(0.02, 1.15, 0),
    new THREE.Vector3(0.08, 1.85, 0),
    new THREE.Vector3(0.16, 2.28, 0),
  ]);
  const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.042, 6, false), steel);
  blade.scale.set(1.2, 1, 0.38);
  blade.userData.isPrimaryTint = true;

  // Circular Gold Tsuba Guard & Tsuka Hilt
  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 18), gold);
  tsuba.position.y = 0.46;
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.044, 0.42, 10), hiltMat);
  hilt.position.y = 0.24;
  const kashira = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.05, 10), gold);
  kashira.position.y = 0.02;

  root.add(blade, tsuba, hilt, kashira);
  attachRig(root, {});
  return root;
}

// 3. VIKING DOUBLE-BLADED BATTLEAXE
export function createRpgAxe(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#78350f', roughness: 0.82 });
  const steel = makeGlossy('#cbd5e1', 0.22, 0.88);
  const brass = makeGlossy('#d97706', 0.28, 0.8);

  const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 12), wood);
  haft.position.y = 1.05;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 12), brass);
  collar.position.y = 1.68;
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 8), steel);
  spike.position.y = 2.22;

  // Twin Crescent Axe Blades
  [-1, 1].forEach((side) => {
    const blade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.055, 14, 1, false, -0.7, 1.4),
      steel,
    );
    blade.rotation.z = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    blade.rotation.y = Math.PI / 2;
    blade.position.set(side * 0.2, 1.72, 0);
    blade.userData.isPrimaryTint = true;
    root.add(blade);
  });

  root.add(haft, collar, spike);
  attachRig(root, {});
  return root;
}

// 4. THUNDER WARHAMMER
export function createRpgHammer(): THREE.Group {
  const root = new THREE.Group();
  const haftMat = makePBR({ color: '#5c3a21', roughness: 0.78 });
  const ironMat = makeGlossy('#475569', 0.3, 0.82);
  const runeMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 1.2,
  });

  const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.95, 12), haftMat);
  haft.position.y = 0.98;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.46), ironMat);
  head.position.y = 1.76;
  head.userData.isPrimaryTint = true;

  [-0.44, 0.44].forEach((fx) => {
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.5), runeMat);
    face.position.set(fx, 1.76, 0);
    root.add(face);
  });

  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 6), ironMat);
  crown.position.y = 2.1;

  root.add(haft, head, crown);
  attachRig(root, {});
  return root;
}

// 5. ELVEN RECURVE BOW & GLOWING ARROW
export function createRpgBow(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#854d0e', roughness: 0.55 });
  const gold = makeGlossy('#facc15', 0.2, 0.85);

  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, -0.22),
    new THREE.Vector3(0, 0.45, 0.16),
    new THREE.Vector3(0, 0.95, 0.22),
    new THREE.Vector3(0, 1.45, 0.16),
    new THREE.Vector3(0, 1.8, -0.22),
  ]);
  const limbs = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 22, 0.045, 10, false), wood);
  limbs.userData.isPrimaryTint = true;

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 12), gold);
  grip.position.set(0, 0.95, 0.22);

  // Bowstring
  const stringMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 1.7, 6),
    makePBR({ color: '#f8fafc', roughness: 0.4 }),
  );
  stringMesh.position.set(0, 0.95, -0.22);

  // Knocked Glowing Emerald Arrow
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.05, 8), wood);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0.95, 0.28);
  const arrowhead = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.16, 4),
    new THREE.MeshStandardMaterial({ color: '#4ade80', emissive: '#22c55e', emissiveIntensity: 1.1 }),
  );
  arrowhead.rotation.x = Math.PI / 2;
  arrowhead.position.set(0, 0.95, 0.84);

  root.add(limbs, grip, stringMesh, shaft, arrowhead);
  attachRig(root, {});
  return root;
}

// 6. ARCANE WIZARD CRYSTAL STAFF
export function createRpgStaff(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { spinMeshes: [] };
  const wood = makePBR({ color: '#451a03', roughness: 0.65 });
  const gold = makeGlossy('#eab308', 0.2, 0.85);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 2.0, 12), wood);
  shaft.position.y = 1.0;

  // Gold Cradle Prongs
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.18, 12), gold);
  collar.position.y = 2.02;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.34, 6), gold);
    prong.position.set(Math.cos(a) * 0.13, 2.22, Math.sin(a) * 0.13);
    prong.rotation.z = -Math.cos(a) * 0.35;
    prong.rotation.x = Math.sin(a) * 0.35;
    root.add(prong);
  }

  // Spinning Glowing Amethyst Crystal Orb
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({
      color: '#e879f9',
      emissive: '#a855f7',
      emissiveIntensity: 1.35,
      roughness: 0.15,
    }),
  );
  gem.position.y = 2.32;
  gem.userData.isPrimaryTint = true;
  root.add(shaft, collar, gem);
  rig.spinMeshes?.push({ mesh: gem, speed: 1.1 });

  attachRig(root, rig);
  return root;
}

// 7. ROYAL HERALDIC KITE SHIELD
export function createRpgShield(): THREE.Group {
  const root = new THREE.Group();
  const rimMat = makeGlossy('#eab308', 0.22, 0.85);
  const faceMat = makeGlossy('#1d4ed8', 0.32, 0.35);
  const steelMat = makeGlossy('#e2e8f0', 0.2, 0.88);

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.28, 1.15, 6), faceMat);
  plate.scale.set(1, 1, 0.18);
  plate.position.y = 0.65;
  plate.userData.isPrimaryTint = true;

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.31, 1.2, 6), rimMat);
  rim.scale.set(1, 1, 0.11);
  rim.position.y = 0.65;

  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), steelMat);
  boss.scale.set(1, 1, 0.55);
  boss.position.set(0, 0.72, 0.11);

  root.add(rim, plate, boss);
  attachRig(root, {});
  return root;
}

// 8. TACTICAL HANDGUN PISTOL
export function createRpgPistol(): THREE.Group {
  const root = new THREE.Group();
  const slideMat = makeGlossy('#334155', 0.26, 0.82);
  const polymerMat = makePBR({ color: '#18181b', roughness: 0.75 });

  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.92), slideMat);
  slide.position.set(0, 0.56, 0.08);
  slide.userData.isPrimaryTint = true;

  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.86), polymerMat);
  lower.position.set(0, 0.44, 0.06);

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.22), polymerMat);
  grip.position.set(0, 0.22, -0.24);
  grip.rotation.x = 0.22;

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.22), polymerMat);
  guard.position.set(0, 0.33, -0.02);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 12), slideMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, 0.56, 0.56);

  root.add(slide, lower, grip, guard, muzzle);
  attachRig(root, {});
  return root;
}

// 9. TACTICAL ASSAULT CARBINE RIFLE
export function createRpgRifle(): THREE.Group {
  const root = new THREE.Group();
  const receiverMat = makeGlossy('#1e293b', 0.3, 0.72);
  const barrelMat = makeGlossy('#475569', 0.24, 0.85);
  const gripMat = makePBR({ color: '#0f172a', roughness: 0.78 });

  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.95), receiverMat);
  receiver.position.set(0, 0.58, 0);
  receiver.userData.isPrimaryTint = true;

  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.68), barrelMat);
  handguard.position.set(0, 0.6, 0.75);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 12), barrelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.61, 1.32);

  // Curved Magazine, Grip & Adjustable Stock
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.18), gripMat);
  mag.position.set(0, 0.34, 0.24);
  mag.rotation.x = -0.22;

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.14), gripMat);
  grip.position.set(0, 0.36, -0.22);
  grip.rotation.x = 0.28;

  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.58), gripMat);
  stock.position.set(0, 0.56, -0.72);

  // Red-Dot Holo Scope on Top Rail
  const scope = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.26), receiverMat);
  scope.position.set(0, 0.76, 0.05);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.9 }),
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.76, 0.05);

  root.add(receiver, handguard, barrel, mag, grip, stock, scope, lens);
  attachRig(root, {});
  return root;
}

// 10. PRECISION SNIPER RIFLE WITH BIPOD
export function createRpgSniper(): THREE.Group {
  const root = new THREE.Group();
  const bodyMat = makePBR({ color: '#3f6212', roughness: 0.62 });
  const steelMat = makeGlossy('#1e293b', 0.24, 0.86);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 1.25), bodyMat);
  chassis.position.set(0, 0.54, 0.05);
  chassis.userData.isPrimaryTint = true;

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.18, 12), steelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.58, 1.2);

  const brake = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.16), steelMat);
  brake.position.set(0, 0.58, 1.82);

  // High-Magnification Optic Scope
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.68, 14), steelMat);
  scope.rotation.x = Math.PI / 2;
  scope.position.set(0, 0.76, 0.08);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.65), bodyMat);
  stock.position.set(0, 0.5, -0.82);

  // Deployed Folding Bipod Legs
  [-1, 1].forEach((s) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), steelMat);
    leg.position.set(s * 0.16, 0.25, 0.68);
    leg.rotation.z = s * 0.36;
    root.add(leg);
  });

  root.add(chassis, barrel, brake, scope, stock);
  attachRig(root, {});
  return root;
}

// 11. SCI-FI PLASMA BLASTER CANNON
export function createRpgBlaster(): THREE.Group {
  const root = new THREE.Group();
  const shellMat = makeGlossy('#f8fafc', 0.22, 0.35);
  const darkMat = makeGlossy('#0f172a', 0.3, 0.72);
  const plasmaMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0ea5e9',
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 1.35), shellMat);
  frame.position.set(0, 0.58, 0.1);
  frame.userData.isPrimaryTint = true;

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.72, 14), plasmaMat);
  core.rotation.x = Math.PI / 2;
  core.position.set(0, 0.6, 0.38);

  const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 10, 20), plasmaMat);
  muzzleRing.position.set(0, 0.58, 0.82);

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.18), darkMat);
  grip.position.set(0, 0.3, -0.25);
  grip.rotation.x = 0.24;

  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.45), darkMat);
  stock.position.set(0, 0.54, -0.72);

  root.add(frame, core, muzzleRing, grip, stock);
  attachRig(root, {});
  return root;
}

// 12. RPG HEALTH & MANA POTION ELIXIRS
export function createRpgPotion(): THREE.Group {
  const root = new THREE.Group();
  const corkMat = makePBR({ color: '#b45309', roughness: 0.85 });
  const glassMat = makeGlass('#e0f2fe', 0.45);

  const addBottle = (x: number, liquidCol: string, scale: number, tint: boolean) => {
    const g = new THREE.Group();
    g.position.x = x;
    g.scale.setScalar(scale);

    const liquid = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 18, 14),
      new THREE.MeshStandardMaterial({
        color: liquidCol,
        emissive: liquidCol,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      }),
    );
    liquid.position.y = 0.34;
    if (tint) liquid.userData.isPrimaryTint = true;

    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), glassMat);
    shell.position.y = 0.34;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.26, 14), glassMat);
    neck.position.y = 0.74;

    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 12), corkMat);
    cork.position.y = 0.9;

    g.add(liquid, shell, neck, cork);
    root.add(g);
  };

  addBottle(-0.34, '#ef4444', 1.05, true); // Health Potion
  addBottle(0.38, '#3b82f6', 0.86, false); // Mana Potion

  attachRig(root, {});
  return root;
}

// 13. OPEN RPG TREASURE CHEST
export function createRpgChest(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#78350f', roughness: 0.75 });
  const gold = makeGlossy('#facc15', 0.18, 0.88);
  const iron = makeGlossy('#334155', 0.35, 0.78);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.62, 0.88), wood);
  base.position.y = 0.31;
  base.userData.isPrimaryTint = true;
  root.add(base);

  // Iron & Gold Straps
  [-0.5, 0.5].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.92), iron);
    strap.position.set(sx, 0.32, 0);
    root.add(strap);
  });

  // Glowing Gold Coins & Gems Inside
  for (let i = 0; i < 6; i++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), gold);
    coin.position.set(-0.4 + i * 0.16, 0.64 + (i % 2) * 0.06, ((i % 3) - 1) * 0.16);
    root.add(coin);
  }
  const ruby = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.13, 0),
    new THREE.MeshStandardMaterial({ color: '#f43f5e', emissive: '#e11d48', emissiveIntensity: 0.8 }),
  );
  ruby.position.set(0.15, 0.72, 0.1);
  root.add(ruby);

  // Propped-Open Arched Lid
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.62, -0.44);
  lidGroup.rotation.x = -0.68;
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.44, 1.35, 16, 1, false, 0, Math.PI),
    wood,
  );
  lid.rotation.z = Math.PI / 2;
  lid.position.set(0, 0, 0.44);
  lid.userData.isPrimaryTint = true;
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.08), gold);
  lock.position.set(0, 0.02, 0.9);
  lidGroup.add(lid, lock);
  root.add(lidGroup);

  attachRig(root, {});
  return root;
}

// 14. MAGIC POWER CRYSTAL CLUSTER
export function createRpgCrystal(): THREE.Group {
  const root = new THREE.Group();
  const rock = makePBR({ color: '#334155', roughness: 0.9, flatShading: true });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#06b6d4',
    emissiveIntensity: 1.05,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.9,
  });

  const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), rock);
  base.scale.set(1.2, 0.42, 1.2);
  base.position.y = 0.2;
  root.add(base);

  const shards: [number, number, number, number, number, number][] = [
    [0, 0.85, 0, 0.22, 1.45, 0.05],
    [-0.32, 0.65, 0.18, 0.16, 1.05, 0.34],
    [0.34, 0.62, -0.15, 0.15, 0.98, -0.32],
    [0.12, 0.55, 0.34, 0.13, 0.82, -0.22],
  ];
  shards.forEach(([x, y, z, r, h, rz]) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, r, h, 6), crystalMat);
    s.position.set(x, y, z);
    s.rotation.z = rz;
    s.userData.isPrimaryTint = true;
    root.add(s);
  });

  attachRig(root, {});
  return root;
}

// 15. DUNGEON WARP PORTAL ARCH
export function createRpgPortal(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { spinMeshes: [] };
  const stone = makePBR({ color: '#475569', roughness: 0.86, flatShading: true });

  // Carved Stone Plinth + Pillars + Arch Ring
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.95), stone);
  plinth.position.y = 0.12;
  root.add(plinth);

  [-0.98, 0.98].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.85, 0.45), stone);
    pillar.position.set(px, 1.12, 0);
    root.add(pillar);
  });

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.22, 10, 22, Math.PI),
    stone,
  );
  arch.position.set(0, 1.98, 0);
  root.add(arch);

  // Swirling Glowing Energy Vortex
  const vortex = new THREE.Mesh(
    new THREE.CircleGeometry(0.92, 32),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: getPortalVortexTexture(),
      emissive: '#a855f7',
      emissiveMap: getPortalVortexTexture(),
      emissiveIntensity: 1.25,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),
  );
  vortex.position.set(0, 1.65, 0);
  vortex.scale.set(0.92, 1.35, 1);
  vortex.userData.isPrimaryTint = true;
  root.add(vortex);
  rig.spinMeshes?.push({ mesh: vortex, speed: 0.95, axis: 'z' });

  attachRig(root, rig);
  return root;
}

// 16. MEDIEVAL CASTLE BASTION TOWER
export function createRpgCastleTower(): THREE.Group {
  const root = new THREE.Group();
  const stone = makePBR({ color: '#64748b', roughness: 0.88, flatShading: true });
  const wood = makePBR({ color: '#78350f', roughness: 0.8 });
  const bannerMat = makePBR({ color: '#dc2626', roughness: 0.65 });

  const keep = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 3.8, 14), stone);
  keep.position.y = 1.9;
  keep.userData.isPrimaryTint = true;
  root.add(keep);

  // Battlement Crenelations Ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.3), stone);
    merlon.position.set(Math.sin(a) * 1.18, 3.98, Math.cos(a) * 1.18);
    merlon.rotation.y = a;
    merlon.userData.isPrimaryTint = true;
    root.add(merlon);
  }

  // Conical Slate Spire Roof + Flag
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(1.12, 1.45, 14),
    makePBR({ color: '#1e3a8a', roughness: 0.68 }),
  );
  spire.position.y = 4.52;
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.28, 0.04), bannerMat);
  flag.position.set(0.3, 5.25, 0);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 8), wood);
  pole.position.y = 5.22;
  root.add(spire, flag, pole);

  // Arched Oak Castle Gate + Wall Torches
  const gate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.15, 0.25), wood);
  gate.position.set(0, 0.58, 1.32);
  root.add(gate);

  attachRig(root, {});
  return root;
}
