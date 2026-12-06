import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { attachRig } from '../rigHelpers';

// ======================== FURNITURE (10) ========================

// 1. DINING TABLE
export function createPropDiningTable(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = makePBR({ color: '#92400e', roughness: 0.55 });
  const darkWood = makePBR({ color: '#78350f', roughness: 0.65 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.25), woodMat);
  top.position.y = 0.78;
  top.userData.isPrimaryTint = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 1.04), darkWood);
  apron.position.y = 0.68;
  root.add(top, apron);

  [
    [-0.92, -0.48],
    [0.92, -0.48],
    [-0.92, 0.48],
    [0.92, 0.48],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.74, 10), darkWood);
    leg.position.set(lx, 0.37, lz);
    root.add(leg);
  });

  // Ceramic Centerpiece Bowl + Fruit
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.12, 0.12, 16),
    makeGlossy('#f8fafc', 0.18, 0.05),
  );
  bowl.position.y = 0.89;
  const fruit = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 8),
    makePBR({ color: '#ef4444', roughness: 0.4 }),
  );
  fruit.position.set(0.04, 0.96, 0.02);
  root.add(bowl, fruit);
  return root;
}

// 2. WOODEN CHAIR
export function createPropWoodenChair(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = makePBR({ color: '#a16207', roughness: 0.58 });
  const cushionMat = makePBR({ color: '#dc2626', roughness: 0.85 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.56), woodMat);
  seat.position.y = 0.46;
  seat.userData.isPrimaryTint = true;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.48), cushionMat);
  pad.position.y = 0.51;
  root.add(seat, pad);

  [
    [-0.22, -0.22],
    [0.22, -0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.44, 8), woodMat);
    leg.position.set(lx, 0.22, lz);
    root.add(leg);
  });

  // Backrest Posts & Slats
  [-0.22, 0.22].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 8), woodMat);
    post.position.set(px, 0.76, -0.24);
    root.add(post);
  });
  [0.72, 0.88, 1.0].forEach((sy) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.035), woodMat);
    slat.position.set(0, sy, -0.24);
    root.add(slat);
  });
  return root;
}

// 3. SWIVEL OFFICE CHAIR
export function createPropOfficeChair(): THREE.Group {
  const root = new THREE.Group();
  const fabricMat = makePBR({ color: '#1e293b', roughness: 0.78 });
  const chromeMat = makeGlossy('#cbd5e1', 0.16, 0.88);
  const darkMat = makeGlossy('#0f172a', 0.35, 0.4);

  // 5-Star Base + Casters
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.34, 12), chromeMat);
  hub.position.y = 0.24;
  root.add(hub);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.32), chromeMat);
    arm.position.set(Math.sin(a) * 0.16, 0.08, Math.cos(a) * 0.16);
    arm.rotation.y = a;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), darkMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.3, 0.035, Math.cos(a) * 0.3);
    root.add(arm, wheel);
  }

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.56), fabricMat);
  seat.position.y = 0.46;
  seat.userData.isPrimaryTint = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.1), fabricMat);
  back.position.set(0, 0.84, -0.24);
  back.rotation.x = -0.08;
  back.userData.isPrimaryTint = true;
  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.09), fabricMat);
  headrest.position.set(0, 1.24, -0.27);
  root.add(seat, back, headrest);

  [-0.31, 0.31].forEach((ax) => {
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.06), chromeMat);
    stem.position.set(ax, 0.58, 0);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.32), darkMat);
    pad.position.set(ax, 0.69, 0.02);
    root.add(stem, pad);
  });
  return root;
}

// 4. PLUSH 3-SEAT SOFA
export function createPropSofa(): THREE.Group {
  const root = new THREE.Group();
  const fabricMat = makePBR({ color: '#0284c7', roughness: 0.85 });
  const pillowMat = makePBR({ color: '#facc15', roughness: 0.82 });
  const legMat = makePBR({ color: '#78350f', roughness: 0.55 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, 0.96), fabricMat);
  frame.position.y = 0.24;
  frame.userData.isPrimaryTint = true;
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.64, 0.22), fabricMat);
  backrest.position.set(0, 0.62, -0.37);
  backrest.userData.isPrimaryTint = true;
  root.add(frame, backrest);

  [-1.1, 1.1].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.96), fabricMat);
    arm.position.set(ax, 0.44, 0);
    arm.userData.isPrimaryTint = true;
    root.add(arm);
  });

  [-0.66, 0, 0.66].forEach((cx) => {
    const cush = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.15, 0.72), fabricMat);
    cush.position.set(cx, 0.44, 0.08);
    cush.userData.isPrimaryTint = true;
    root.add(cush);
  });

  [-0.84, 0.84].forEach((px, i) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.14), pillowMat);
    pil.position.set(px, 0.64, -0.14);
    pil.rotation.set(-0.2, i === 0 ? 0.3 : -0.3, 0);
    root.add(pil);
  });

  [
    [-1.08, -0.38],
    [1.08, -0.38],
    [-1.08, 0.38],
    [1.08, 0.38],
  ].forEach(([lx, lz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.12, 8), legMat);
    foot.position.set(lx, 0.06, lz);
    root.add(foot);
  });
  return root;
}

// 5. COZY ARMCHAIR
export function createPropArmchair(): THREE.Group {
  const root = new THREE.Group();
  const fabricMat = makePBR({ color: '#ea580c', roughness: 0.84 });
  const legMat = makePBR({ color: '#451a03', roughness: 0.6 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 0.88), fabricMat);
  base.position.y = 0.26;
  base.userData.isPrimaryTint = true;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.74), fabricMat);
  seat.position.set(0, 0.46, 0.04);
  seat.userData.isPrimaryTint = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.6, 0.22), fabricMat);
  back.position.set(0, 0.62, -0.34);
  back.userData.isPrimaryTint = true;
  root.add(base, seat, back);

  [-0.41, 0.41].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.88), fabricMat);
    arm.position.set(ax, 0.45, 0);
    arm.userData.isPrimaryTint = true;
    root.add(arm);
  });
  [
    [-0.4, -0.36],
    [0.4, -0.36],
    [-0.4, 0.36],
    [0.4, 0.36],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.12, 8), legMat);
    leg.position.set(lx, 0.06, lz);
    root.add(leg);
  });
  return root;
}

// 6. STUDY & OFFICE DESK
export function createPropDesk(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = makePBR({ color: '#b45309', roughness: 0.55 });
  const metalMat = makeGlossy('#334155', 0.28, 0.72);
  const chromeMat = makeGlossy('#e2e8f0', 0.18, 0.85);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.82), woodMat);
  top.position.y = 0.78;
  top.userData.isPrimaryTint = true;

  // Drawer Pedestal on Right
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.74), woodMat);
  ped.position.set(0.56, 0.4, 0);
  [0.24, 0.44, 0.62].forEach((hy) => {
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.04), chromeMat);
    pull.position.set(0.56, hy, 0.38);
    root.add(pull);
  });

  // Steel Left Frame Legs
  [-0.32, 0.32].forEach((lz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), metalMat);
    leg.position.set(-0.78, 0.37, lz);
    root.add(leg);
  });
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.68), metalMat);
  crossbar.position.set(-0.78, 0.12, 0);

  root.add(top, ped, crossbar);
  return root;
}

// 7. PLATFORM BED
export function createPropBed(): THREE.Group {
  const root = new THREE.Group();
  const frameMat = makePBR({ color: '#78350f', roughness: 0.62 });
  const sheetMat = makePBR({ color: '#f8fafc', roughness: 0.88 });
  const duvetMat = makePBR({ color: '#2563eb', roughness: 0.82 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.32, 2.28), frameMat);
  frame.position.y = 0.16;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.05, 0.12), frameMat);
  headboard.position.set(0, 0.56, -1.08);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.24, 2.12), sheetMat);
  mattress.position.set(0, 0.44, 0);
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.26, 1.38), duvetMat);
  duvet.position.set(0, 0.46, 0.38);
  duvet.userData.isPrimaryTint = true;
  root.add(frame, headboard, mattress, duvet);

  [-0.4, 0.4].forEach((px) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.4), sheetMat);
    pillow.position.set(px, 0.61, -0.76);
    root.add(pillow);
  });
  return root;
}

// 8. BOOKCASE & BOOKS
export function createPropBookshelf(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = makePBR({ color: '#78350f', roughness: 0.64 });

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 0.05), woodMat);
  back.position.set(0, 1.05, -0.18);
  [-0.68, 0.68].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.4), woodMat);
    side.position.set(sx, 1.05, 0);
    side.userData.isPrimaryTint = true;
    root.add(side);
  });
  [0.05, 0.55, 1.05, 1.55, 2.06].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 0.38), woodMat);
    shelf.position.set(0, sy, 0);
    shelf.userData.isPrimaryTint = true;
    root.add(shelf);
  });

  const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#0ea5e9'];
  [0.58, 1.08, 1.58].forEach((by, rowIdx) => {
    for (let i = 0; i < 6; i++) {
      const h = 0.26 + ((i + rowIdx) % 3) * 0.05;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, h, 0.24),
        makePBR({ color: bookColors[(i + rowIdx * 2) % bookColors.length], roughness: 0.7 }),
      );
      book.position.set(-0.48 + i * 0.11 + (rowIdx % 2) * 0.28, by + h * 0.5, 0.02);
      root.add(book);
    }
  });
  root.add(back);
  return root;
}

// 9. STORAGE CABINET
export function createPropCabinet(): THREE.Group {
  const root = new THREE.Group();
  const bodyMat = makePBR({ color: '#e2e8f0', roughness: 0.45 });
  const trimMat = makePBR({ color: '#94a3b8', roughness: 0.4 });
  const chromeMat = makeGlossy('#cbd5e1', 0.15, 0.88);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.9, 0.56), bodyMat);
  body.position.y = 0.99;
  body.userData.isPrimaryTint = true;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.08, 0.52), trimMat);
  plinth.position.y = 0.04;
  [-0.28, 0.28].forEach((dx, idx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.78, 0.04), trimMat);
    door.position.set(dx, 1.0, 0.28);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), chromeMat);
    knob.position.set(idx === 0 ? -0.06 : 0.06, 1.02, 0.32);
    root.add(door, knob);
  });
  root.add(body, plinth);
  return root;
}

// 10. MODERN COFFEE TABLE
export function createPropCoffeeTable(): THREE.Group {
  const root = new THREE.Group();
  const metalMat = makeGlossy('#1e293b', 0.25, 0.78);
  const woodMat = makePBR({ color: '#92400e', roughness: 0.55 });
  const glassMat = makeGlass('#bae6fd', 0.42);

  const topGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 0.78), glassMat);
  topGlass.position.y = 0.46;
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.84), metalMat);
  rim.position.y = 0.43;
  rim.userData.isPrimaryTint = true;
  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.62), woodMat);
  lowerShelf.position.y = 0.18;
  root.add(topGlass, rim, lowerShelf);

  [
    [-0.64, -0.35],
    [0.64, -0.35],
    [-0.64, 0.35],
    [0.64, 0.35],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 8), metalMat);
    leg.position.set(lx, 0.22, lz);
    root.add(leg);
  });
  return root;
}

// ======================== DECOR & MIRRORS (8) ========================

// 11. STANDING VANITY MIRROR
export function createPropWallMirror(): THREE.Group {
  const root = new THREE.Group();
  const frameMat = makeGlossy('#eab308', 0.22, 0.82);
  const mirrorMat = new THREE.MeshPhysicalMaterial({
    color: '#f1f5f9',
    metalness: 0.98,
    roughness: 0.03,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.78, 0.07), frameMat);
  frame.position.set(0, 0.96, 0);
  frame.rotation.x = -0.1;
  frame.userData.isPrimaryTint = true;

  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.66, 0.08), mirrorMat);
  glass.position.set(0, 0.96, 0.006);
  glass.rotation.x = -0.1;

  const archTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 0.07, 20, 1, false, 0, Math.PI),
    frameMat,
  );
  archTop.rotation.z = Math.PI / 2;
  archTop.rotation.y = Math.PI / 2;
  archTop.position.set(0, 1.84, -0.09);

  // Rear easel kickstand
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.45, 0.05), frameMat);
  stand.position.set(0, 0.7, -0.28);
  stand.rotation.x = 0.26;

  root.add(frame, glass, stand);
  return root;
}

// 12. ROUND MIRROR WITH CONSOLE SHELF
export function createPropRoundMirror(): THREE.Group {
  const root = new THREE.Group();
  const frameMat = makeGlossy('#1e293b', 0.25, 0.72);
  const mirrorMat = new THREE.MeshPhysicalMaterial({
    color: '#f8fafc',
    metalness: 0.98,
    roughness: 0.03,
    clearcoat: 1,
  });
  const shelfMat = makePBR({ color: '#92400e', roughness: 0.55 });

  // Pedestal Console Table + Round Mirror Mounted Above
  const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.38), shelfMat);
  consoleTop.position.set(0, 0.78, 0);
  [-0.46, 0.46].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.76, 8), frameMat);
    leg.position.set(lx, 0.38, 0);
    root.add(leg);
  });

  const mirrorRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 12, 28), frameMat);
  mirrorRing.position.set(0, 1.42, -0.1);
  mirrorRing.userData.isPrimaryTint = true;
  const mirrorDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 28), mirrorMat);
  mirrorDisk.rotation.x = Math.PI / 2;
  mirrorDisk.position.set(0, 1.42, -0.1);

  root.add(consoleTop, mirrorRing, mirrorDisk);
  return root;
}

// 13. STANDING FLOOR LAMP
export function createPropFloorLamp(): THREE.Group {
  const root = new THREE.Group();
  const brassMat = makeGlossy('#ca8a04', 0.22, 0.82);
  const shadeMat = makePBR({
    color: '#fef3c7',
    emissive: '#fde047',
    emissiveIntensity: 0.75,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 18), brassMat);
  base.position.y = 0.025;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.56, 12), brassMat);
  pole.position.y = 0.8;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.38, 18, 1, true), shadeMat);
  shade.position.y = 1.68;
  shade.userData.isPrimaryTint = true;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 10, 8),
    makePBR({ color: '#ffffff', emissive: '#fef08a', emissiveIntensity: 1.4 }),
  );
  bulb.position.y = 1.64;

  root.add(base, pole, shade, bulb);
  return root;
}

// 14. DESK TABLE LAMP
export function createPropTableLamp(): THREE.Group {
  const root = new THREE.Group();
  const baseMat = makeGlossy('#0ea5e9', 0.22, 0.15);
  const brassMat = makeGlossy('#facc15', 0.2, 0.8);
  const shadeMat = makePBR({
    color: '#f8fafc',
    emissive: '#fef08a',
    emissiveIntensity: 0.65,
    side: THREE.DoubleSide,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.24, 16), baseMat);
  base.position.y = 0.12;
  base.userData.isPrimaryTint = true;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), brassMat);
  neck.position.y = 0.3;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.21, 0.22, 16, 1, true), shadeMat);
  shade.position.y = 0.44;
  root.add(base, neck, shade);
  return root;
}

// 15. CLASSIC CLOCK (WITH ANIMATED HANDS)
export function createPropWallClock(): THREE.Group {
  const root = new THREE.Group();
  const rimMat = makeGlossy('#78350f', 0.3, 0.2);
  const faceMat = makePBR({ color: '#f8fafc', roughness: 0.35 });
  const handMat = makePBR({ color: '#0f172a', roughness: 0.4 });

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.22), rimMat);
  stand.position.y = 0.03;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 12, 26), rimMat);
  rim.position.y = 0.42;
  rim.userData.isPrimaryTint = true;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), faceMat);
  face.rotation.x = Math.PI / 2;
  face.position.y = 0.42;

  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.02), handMat);
  minHand.position.set(0, 0.49, 0.03);
  const hrHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.02), handMat);
  hrHand.position.set(0.05, 0.42, 0.03);

  root.add(stand, rim, face, minHand, hrHand);
  attachRig(root, { spinMeshes: [{ mesh: minHand, speed: 0.6, axis: 'z' }] });
  return root;
}

// 16. INDOOR POTTED PLANT
export function createPropPottedPlant(): THREE.Group {
  const root = new THREE.Group();
  const potMat = makePBR({ color: '#c2410c', roughness: 0.72 });
  const soilMat = makePBR({ color: '#451a03', roughness: 0.95 });
  const leafMat = makePBR({ color: '#16a34a', roughness: 0.65 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.36, 14), potMat);
  pot.position.y = 0.18;
  pot.userData.isPrimaryTint = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 16), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.36;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14), soilMat);
  soil.position.y = 0.34;
  root.add(pot, rim, soil);

  const foliage: THREE.Object3D[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 6), leafMat);
    leaf.position.set(Math.cos(a) * 0.14, 0.58 + (i % 2) * 0.08, Math.sin(a) * 0.14);
    leaf.rotation.z = -Math.cos(a) * 0.42;
    leaf.rotation.x = Math.sin(a) * 0.42;
    root.add(leaf);
    foliage.push(leaf);
  }
  attachRig(root, { foliage });
  return root;
}

// 17. WOVEN AREA RUG
export function createPropAreaRug(): THREE.Group {
  const root = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.03, 1.9),
    makePBR({ color: '#0284c7', roughness: 0.95 }),
  );
  outer.position.y = 0.015;
  outer.userData.isPrimaryTint = true;
  const border = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.036, 1.5),
    makePBR({ color: '#f8fafc', roughness: 0.94 }),
  );
  border.position.y = 0.018;
  const center = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.04, 1.05),
    makePBR({ color: '#f59e0b', roughness: 0.92 }),
  );
  center.position.y = 0.02;
  root.add(outer, border, center);
  return root;
}

// 18. ART PAINTING EASEL
export function createPropPaintingEasel(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = makePBR({ color: '#92400e', roughness: 0.65 });
  const canvasMat = makePBR({ color: '#f8fafc', roughness: 0.85 });

  [-0.28, 0.28].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.65, 0.05), woodMat);
    leg.position.set(lx, 0.8, 0.05);
    leg.rotation.x = -0.14;
    leg.rotation.z = lx > 0 ? 0.14 : -0.14;
    root.add(leg);
  });
  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.55, 0.05), woodMat);
  backLeg.position.set(0, 0.74, -0.35);
  backLeg.rotation.x = 0.35;

  const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.09), woodMat);
  ledge.position.set(0, 0.72, 0.08);
  const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.04), canvasMat);
  canvas.position.set(0, 1.06, 0.03);
  canvas.rotation.x = -0.14;

  // Painted Landscape Accent Shapes on Canvas
  const sunArt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.045, 14),
    makePBR({ color: '#facc15', roughness: 0.5 }),
  );
  sunArt.rotation.x = Math.PI / 2 - 0.14;
  sunArt.position.set(0.16, 1.2, 0.055);
  const hillArt = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.24, 4),
    makePBR({ color: '#22c55e', roughness: 0.7 }),
  );
  hillArt.position.set(-0.08, 0.96, 0.05);
  hillArt.userData.isPrimaryTint = true;

  root.add(backLeg, ledge, canvas, sunArt, hillArt);
  return root;
}

// ======================== HOME & SCHOOL PROPS (8) ========================

// 19. FLATSCREEN TV & MEDIA CONSOLE
export function createPropTvStand(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = makePBR({ color: '#78350f', roughness: 0.6 });
  const blackMat = makeGlossy('#0f172a', 0.2, 0.5);
  const screenMat = makePBR({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.75,
  });

  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 0.52), woodMat);
  consoleBox.position.y = 0.28;
  consoleBox.userData.isPrimaryTint = true;
  const tvNeck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.08), blackMat);
  tvNeck.position.set(0, 0.62, -0.05);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.92, 0.06), blackMat);
  tvFrame.position.set(0, 1.08, -0.05);
  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.82, 0.02), screenMat);
  tvScreen.position.set(0, 1.08, -0.015);
  root.add(consoleBox, tvNeck, tvFrame, tvScreen);
  return root;
}

// 20. DESKTOP PC WORKSTATION
export function createPropPcWorkstation(): THREE.Group {
  const root = new THREE.Group();
  const darkMat = makeGlossy('#1e293b', 0.25, 0.6);
  const screenMat = makePBR({
    color: '#67e8f9',
    emissive: '#06b6d4',
    emissiveIntensity: 0.9,
  });
  const rgbMat = makePBR({
    color: '#c084fc',
    emissive: '#a855f7',
    emissiveIntensity: 1.2,
  });

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.2), darkMat);
  stand.position.set(-0.14, 0.015, -0.1);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.05), darkMat);
  neck.position.set(-0.14, 0.14, -0.15);
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.44, 0.04), darkMat);
  monitor.position.set(-0.14, 0.36, -0.12);
  const display = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.02), screenMat);
  display.position.set(-0.14, 0.36, -0.095);

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.025, 0.15), darkMat);
  keyboard.position.set(-0.18, 0.015, 0.14);
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.11), darkMat);
  mouse.position.set(0.14, 0.015, 0.14);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.46), darkMat);
  tower.position.set(0.42, 0.24, -0.02);
  tower.userData.isPrimaryTint = true;
  const rgbStrip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.03), rgbMat);
  rgbStrip.position.set(0.31, 0.24, 0.21);

  root.add(stand, neck, monitor, display, keyboard, mouse, tower, rgbStrip);
  return root;
}

// 21. ROLLING CLASSROOM WHITEBOARD
export function createPropWhiteboard(): THREE.Group {
  const root = new THREE.Group();
  const steelMat = makeGlossy('#94a3b8', 0.28, 0.72);
  const boardMat = makeGlossy('#ffffff', 0.18, 0.02);
  const darkMat = makePBR({ color: '#1e293b', roughness: 0.5 });

  [-0.78, 0.78].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.85, 8), steelMat);
    post.position.set(px, 0.96, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.62), steelMat);
    foot.position.set(px, 0.05, 0);
    root.add(post, foot);
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.12, 0.06), steelMat);
  frame.position.y = 1.38;
  frame.userData.isPrimaryTint = true;
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.0, 0.07), boardMat);
  board.position.y = 1.38;
  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.12), darkMat);
  tray.position.set(0, 0.82, 0.06);
  const marker = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8),
    makePBR({ color: '#ef4444' }),
  );
  marker.rotation.z = Math.PI / 2;
  marker.position.set(-0.2, 0.85, 0.08);
  root.add(frame, board, tray, marker);
  return root;
}

// 22. SCHOOL HALLWAY LOCKER
export function createPropSchoolLocker(): THREE.Group {
  const root = new THREE.Group();
  const lockerMat = makeGlossy('#2563eb', 0.35, 0.45);
  const steelMat = makeGlossy('#cbd5e1', 0.2, 0.85);
  const slotMat = makePBR({ color: '#0f172a', roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.92, 0.54), lockerMat);
  body.position.y = 0.96;
  body.userData.isPrimaryTint = true;
  [1.68, 1.6, 0.25].forEach((vy) => {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.02), slotMat);
    vent.position.set(0, vy, 0.275);
    root.add(vent);
  });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.04), steelMat);
  handle.position.set(0.18, 1.06, 0.28);
  const lockDial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12), steelMat);
  lockDial.rotation.x = Math.PI / 2;
  lockDial.position.set(0.18, 1.24, 0.28);
  root.add(body, handle, lockDial);
  return root;
}

// 23. DOUBLE-DOOR REFRIGERATOR
export function createPropFridge(): THREE.Group {
  const root = new THREE.Group();
  const steelMat = makeGlossy('#cbd5e1', 0.22, 0.84);
  const handleMat = makeGlossy('#475569', 0.2, 0.75);
  const darkMat = makePBR({ color: '#0f172a', roughness: 0.4 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.12, 0.92), steelMat);
  body.position.y = 1.06;
  body.userData.isPrimaryTint = true;

  // Center door seam + handles
  const seamV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.38, 0.02), darkMat);
  seamV.position.set(0, 1.4, 0.465);
  const seamH = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.02, 0.02), darkMat);
  seamH.position.set(0, 0.72, 0.465);
  [-0.08, 0.08].forEach((hx) => {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.78, 8), handleMat);
    h.position.set(hx, 1.38, 0.49);
    root.add(h);
  });
  const freezerHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 8), handleMat);
  freezerHandle.rotation.z = Math.PI / 2;
  freezerHandle.position.set(0, 0.6, 0.49);
  const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.03), darkMat);
  dispenser.position.set(-0.28, 1.35, 0.46);

  root.add(body, seamV, seamH, freezerHandle, dispenser);
  return root;
}

// 24. KITCHEN RANGE & OVEN
export function createPropStoveOven(): THREE.Group {
  const root = new THREE.Group();
  const steelMat = makeGlossy('#cbd5e1', 0.24, 0.82);
  const glassTop = makeGlossy('#09090b', 0.1, 0.4);
  const ovenGlow = makePBR({ color: '#fbbf24', emissive: '#f97316', emissiveIntensity: 0.65 });

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.9, 0.82), steelMat);
  cabinet.position.y = 0.45;
  cabinet.userData.isPrimaryTint = true;
  const backGuard = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.08), steelMat);
  backGuard.position.set(0, 1.04, -0.37);
  const cooktop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.72), glassTop);
  cooktop.position.set(0, 0.91, 0.02);
  const ovenWindow = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.38, 0.04), ovenGlow);
  ovenWindow.position.set(0, 0.48, 0.41);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.05), steelMat);
  handle.position.set(0, 0.72, 0.44);

  [-0.22, 0.22].forEach((bx) => {
    [-0.16, 0.18].forEach((bz) => {
      const burner = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.015, 6, 16),
        makePBR({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.6 }),
      );
      burner.rotation.x = Math.PI / 2;
      burner.position.set(bx, 0.935, bz);
      root.add(burner);
    });
  });

  root.add(cabinet, backGuard, cooktop, ovenWindow, handle);
  return root;
}

// 25. INTERIOR DOORWAY
export function createPropDoorFrame(): THREE.Group {
  const root = new THREE.Group();
  const trimMat = makePBR({ color: '#f8fafc', roughness: 0.5 });
  const doorMat = makePBR({ color: '#92400e', roughness: 0.62 });
  const brassMat = makeGlossy('#facc15', 0.2, 0.85);

  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.28, 0.16), trimMat);
  leftPost.position.set(-0.54, 1.14, 0);
  const rightPost = leftPost.clone();
  rightPost.position.x = 0.54;
  const header = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.16), trimMat);
  header.position.y = 2.22;

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.48, 0, 0);
  doorPivot.rotation.y = 0.32;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.16, 0.07), doorMat);
  leaf.position.set(0.48, 1.08, 0);
  leaf.userData.isPrimaryTint = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), brassMat);
  knob.position.set(0.86, 1.0, 0.055);
  doorPivot.add(leaf, knob);

  root.add(leftPost, rightPost, header, doorPivot);
  return root;
}

// 26. PEDAL TRASH BIN
export function createPropTrashBin(): THREE.Group {
  const root = new THREE.Group();
  const metalMat = makeGlossy('#cbd5e1', 0.25, 0.82);
  const darkMat = makePBR({ color: '#1e293b', roughness: 0.55 });

  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.58, 18), metalMat);
  bin.position.y = 0.29;
  bin.userData.isPrimaryTint = true;
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    darkMat,
  );
  lid.position.y = 0.56;
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.08), darkMat);
  pedal.position.set(0, 0.03, 0.22);
  root.add(bin, lid, pedal);
  return root;
}

// ======================== 3D SHAPES (12) ========================

// 27. BEVELED CUBE BLOCK
export function createShapeCube(): THREE.Group {
  const root = new THREE.Group();
  const s = new THREE.Shape();
  const r = 0.42;
  s.moveTo(-r, -r);
  s.lineTo(r, -r);
  s.lineTo(r, r);
  s.lineTo(-r, r);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.84,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  geo.center();
  const mat = makeGlossy('#3b82f6', 0.22, 0.12);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.5;
  mesh.userData.isPrimaryTint = true;
  root.add(mesh);
  return root;
}

// 28. POLISHED SPHERE ORB
export function createShapeSphere(): THREE.Group {
  const root = new THREE.Group();
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 32, 24),
    makeGlossy('#ec4899', 0.15, 0.18),
  );
  orb.position.y = 0.55;
  orb.userData.isPrimaryTint = true;
  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.04, 10, 24),
    makeGlossy('#cbd5e1', 0.2, 0.8),
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.04;
  root.add(orb, baseRing);
  return root;
}

// 29. PRECISION CYLINDER
export function createShapeCylinder(): THREE.Group {
  const root = new THREE.Group();
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.2, 28),
    makeGlossy('#10b981', 0.25, 0.15),
  );
  cyl.position.y = 0.6;
  cyl.userData.isPrimaryTint = true;
  const topTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.03, 8, 28),
    makeGlossy('#e2e8f0', 0.2, 0.75),
  );
  topTrim.rotation.x = Math.PI / 2;
  topTrim.position.y = 1.2;
  root.add(cyl, topTrim);
  return root;
}

// 30. SMOOTH CONE
export function createShapeCone(): THREE.Group {
  const root = new THREE.Group();
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.25, 28),
    makeGlossy('#f59e0b', 0.24, 0.15),
  );
  cone.position.y = 0.625;
  cone.userData.isPrimaryTint = true;
  root.add(cone);
  return root;
}

// 31. FOUR-SIDED PYRAMID
export function createShapePyramid(): THREE.Group {
  const root = new THREE.Group();
  const pyr = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 1.15, 4),
    makePBR({ color: '#eab308', roughness: 0.35, metalness: 0.2, flatShading: true }),
  );
  pyr.position.y = 0.575;
  pyr.rotation.y = Math.PI / 4;
  pyr.userData.isPrimaryTint = true;
  root.add(pyr);
  return root;
}

// 32. TORUS RING
export function createShapeTorus(): THREE.Group {
  const root = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.18, 18, 36),
    makeGlossy('#8b5cf6', 0.18, 0.25),
  );
  ring.position.y = 0.66;
  ring.userData.isPrimaryTint = true;
  root.add(ring);
  return root;
}

// 33. HEXAGONAL PRISM
export function createShapePrism(): THREE.Group {
  const root = new THREE.Group();
  const prism = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 1.15, 6),
    makePBR({ color: '#06b6d4', roughness: 0.28, metalness: 0.25, flatShading: true }),
  );
  prism.position.y = 0.575;
  prism.userData.isPrimaryTint = true;
  root.add(prism);
  return root;
}

// 34. CAPSULE PILL
export function createShapeCapsule(): THREE.Group {
  const root = new THREE.Group();
  const cap = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.36, 0.58, 12, 24),
    makeGlossy('#f43f5e', 0.2, 0.15),
  );
  cap.position.y = 0.65;
  cap.userData.isPrimaryTint = true;
  root.add(cap);
  return root;
}

// 35. ARCHITECTURAL ARCH
export function createShapeArch(): THREE.Group {
  const root = new THREE.Group();
  const shape = new THREE.Shape();
  shape.absarc(0, 0.55, 0.68, 0, Math.PI, false);
  shape.lineTo(-0.68, 0);
  shape.lineTo(-0.36, 0);
  shape.lineTo(-0.36, 0.55);
  shape.absarc(0, 0.55, 0.36, Math.PI, 0, true);
  shape.lineTo(0.36, 0);
  shape.lineTo(0.68, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.18);
  const arch = new THREE.Mesh(geo, makePBR({ color: '#e2e8f0', roughness: 0.45 }));
  arch.position.y = 0.04;
  arch.userData.isPrimaryTint = true;
  root.add(arch);
  return root;
}

// 36. 3D FIVE-POINT STAR
export function createShapeStar(): THREE.Group {
  const root = new THREE.Group();
  const shape = new THREE.Shape();
  const outer = 0.58;
  const inner = 0.26;
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const ang = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.center();
  const star = new THREE.Mesh(
    geo,
    makeGlossy('#facc15', 0.18, 0.72),
  );
  star.position.y = 0.62;
  star.userData.isPrimaryTint = true;
  root.add(star);
  attachRig(root, { spinMeshes: [{ mesh: star, speed: 0.55, axis: 'y' }] });
  return root;
}

// 37. FACETED CRYSTAL DIAMOND
export function createShapeDiamond(): THREE.Group {
  const root = new THREE.Group();
  const dia = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.58, 0),
    makeGlossy('#38bdf8', 0.08, 0.4),
  );
  dia.scale.set(0.85, 1.3, 0.85);
  dia.position.y = 0.76;
  dia.userData.isPrimaryTint = true;
  root.add(dia);
  attachRig(root, { spinMeshes: [{ mesh: dia, speed: 0.65, axis: 'y' }] });
  return root;
}

// 38. SCULPTED 3D HEART
export function createShapeHeart(): THREE.Group {
  const root = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.25);
  shape.bezierCurveTo(0, 0.48, -0.45, 0.55, -0.48, 0.22);
  shape.bezierCurveTo(-0.5, -0.08, -0.18, -0.25, 0, -0.48);
  shape.bezierCurveTo(0.18, -0.25, 0.5, -0.08, 0.48, 0.22);
  shape.bezierCurveTo(0.45, 0.55, 0, 0.48, 0, 0.25);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  geo.center();
  const heart = new THREE.Mesh(geo, makeGlossy('#ef4444', 0.18, 0.15));
  heart.position.y = 0.6;
  heart.userData.isPrimaryTint = true;
  root.add(heart);
  return root;
}
