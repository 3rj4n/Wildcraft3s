import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { attachRig } from '../rigHelpers';

function buildRoomShell(
  width: number,
  depth: number,
  height: number,
  floorColor: string,
  wallColor: string,
  trimColor = '#f8fafc',
  hasCheckeredTile = false,
): THREE.Group {
  const room = new THREE.Group();
  const floorMat = makePBR({
    color: floorColor,
    roughness: hasCheckeredTile ? 0.35 : 0.65,
    metalness: 0.04,
  });
  const wallMat = makePBR({ color: wallColor, roughness: 0.82 });
  const trimMat = makePBR({ color: trimColor, roughness: 0.5 });

  // Base floor slab flush at y=0
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, depth), floorMat);
  floor.position.y = 0.06;
  room.add(floor);

  if (hasCheckeredTile) {
    const altTile = makePBR({ color: '#e2e8f0', roughness: 0.35 });
    const cols = 4;
    const rows = 4;
    const tw = (width - 0.2) / cols;
    const td = (depth - 0.2) / rows;
    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        if ((ix + iz) % 2 === 0) continue;
        const t = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.02, td), altTile);
        t.position.set(
          -width * 0.5 + 0.1 + (ix + 0.5) * tw,
          0.125,
          -depth * 0.5 + 0.1 + (iz + 0.5) * td,
        );
        room.add(t);
      }
    }
  }

  // Open-stage L-shape walls (-Z back wall and -X side wall) for unobstructed camera filming
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.16), wallMat);
  backWall.position.set(0, height * 0.5 + 0.12, -depth * 0.5 + 0.08);
  backWall.userData.isPrimaryTint = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, height, depth), wallMat);
  leftWall.position.set(-width * 0.5 + 0.08, height * 0.5 + 0.12, 0);
  leftWall.userData.isPrimaryTint = true;

  // Baseboard molding
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.04), trimMat);
  baseBack.position.set(0, 0.19, -depth * 0.5 + 0.18);
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, depth), trimMat);
  baseLeft.position.set(-width * 0.5 + 0.18, 0.19, 0);

  room.add(backWall, leftWall, baseBack, baseLeft);
  return room;
}

function addFramedWindow(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rotateY = 0,
  skyGlow = '#bae6fd',
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotateY;
  const frameMat = makePBR({ color: '#f8fafc', roughness: 0.45 });
  const glassMat = makePBR({
    color: skyGlow,
    emissive: skyGlow,
    emissiveIntensity: 0.45,
    roughness: 0.1,
  });

  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), glassMat);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.08, 0.1), frameMat);
  top.position.y = h * 0.5 + 0.02;
  const bot = top.clone();
  bot.position.y = -h * 0.5 - 0.02;
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.08, h + 0.08, 0.1), frameMat);
  left.position.x = -w * 0.5 - 0.02;
  const right = left.clone();
  right.position.x = w * 0.5 + 0.02;
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.08), frameMat);
  g.add(pane, top, bot, left, right, mullion);
  parent.add(g);
}

function addWallDoor(
  parent: THREE.Object3D,
  x: number,
  z: number,
  doorColor = '#78350f',
  rotateY = 0,
) {
  const g = new THREE.Group();
  g.position.set(x, 0.12, z);
  g.rotation.y = rotateY;
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 2.24, 0.1),
    makePBR({ color: '#f8fafc', roughness: 0.5 }),
  );
  frame.position.y = 1.12;
  const leaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 2.12, 0.12),
    makePBR({ color: doorColor, roughness: 0.68 }),
  );
  leaf.position.y = 1.06;
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    makeGlossy('#facc15', 0.2, 0.8),
  );
  knob.position.set(0.35, 1.0, 0.09);
  g.add(frame, leaf, knob);
  parent.add(g);
}

// 1. HOME LIVING ROOM INTERIOR
export function createInteriorLivingRoom(): THREE.Group {
  const root = buildRoomShell(6.4, 5.4, 3.2, '#854d0e', '#f5efe6');
  addFramedWindow(root, -0.8, 1.85, -2.52, 2.0, 1.35);
  addWallDoor(root, 2.15, -2.52, '#78350f');

  // Woven Area Rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.03, 2.4),
    makePBR({ color: '#cbd5e1', roughness: 0.95 }),
  );
  rug.position.set(-0.2, 0.135, 0.2);
  root.add(rug);

  // Plush L-Sectional Sofa
  const sofaMat = makePBR({ color: '#0284c7', roughness: 0.85 });
  const cushionMat = makePBR({ color: '#facc15', roughness: 0.8 });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.36, 0.92), sofaMat);
  sofaBase.position.set(-0.6, 0.32, -1.65);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.52, 0.22), sofaMat);
  sofaBack.position.set(-0.6, 0.68, -2.0);
  const chaise = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 1.5), sofaMat);
  chaise.position.set(-1.39, 0.32, -0.95);
  [-1.2, -0.2].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.16), cushionMat);
    p.position.set(px, 0.62, -1.78);
    p.rotation.x = -0.2;
    root.add(p);
  });
  root.add(sofaBase, sofaBack, chaise);

  // Wood Coffee Table & Mug
  const woodMat = makePBR({ color: '#78350f', roughness: 0.62 });
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.75), woodMat);
  tableTop.position.set(-0.1, 0.5, -0.2);
  root.add(tableTop);
  [-0.55, 0.35].forEach((tx) => {
    [-0.48, 0.08].forEach((tz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.07), woodMat);
      leg.position.set(tx, 0.31, tz);
      root.add(leg);
    });
  });

  // Left Wall Media Console + Glowing Flatscreen TV
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 1.9), woodMat);
  consoleBox.position.set(-2.78, 0.4, 0.2);
  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.05, 1.75),
    makeGlossy('#0f172a', 0.2, 0.5),
  );
  tvFrame.position.set(-2.98, 1.48, 0.2);
  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.92, 1.62),
    makePBR({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.65 }),
  );
  tvScreen.position.set(-2.93, 1.48, 0.2);
  root.add(consoleBox, tvFrame, tvScreen);

  // Standing Warm Floor Lamp & Potted Plant
  const lampStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.04, 1.65, 10),
    makeGlossy('#334155', 0.3, 0.7),
  );
  lampStand.position.set(-2.6, 0.94, -1.9);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.34, 14),
    makePBR({ color: '#fef3c7', emissive: '#fde047', emissiveIntensity: 0.7 }),
  );
  shade.position.set(-2.6, 1.82, -1.9);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.15, 0.38, 12),
    makePBR({ color: '#c2410c', roughness: 0.75 }),
  );
  pot.position.set(0.95, 0.31, -2.0);
  const plant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.32, 0),
    makePBR({ color: '#16a34a', roughness: 0.75 }),
  );
  plant.position.set(0.95, 0.66, -2.0);
  root.add(lampStand, shade, pot, plant);

  return root;
}

// 2. MODERN HOME KITCHEN INTERIOR
export function createInteriorKitchen(): THREE.Group {
  const root = buildRoomShell(6.4, 5.4, 3.2, '#cbd5e1', '#f8fafc', '#94a3b8', true);
  addFramedWindow(root, 0.3, 1.9, -2.52, 1.8, 1.1);

  const cabMat = makeGlossy('#e2e8f0', 0.35, 0.08);
  const counterMat = makeGlossy('#334155', 0.2, 0.15);
  const steelMat = makeGlossy('#cbd5e1', 0.22, 0.82);

  // Back Counter Run + Sink + Stove
  const counterBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.88, 0.85), cabMat);
  counterBack.position.set(0.4, 0.56, -2.1);
  const topBack = new THREE.Mesh(new THREE.BoxGeometry(4.26, 0.08, 0.9), counterMat);
  topBack.position.set(0.4, 1.02, -2.1);
  const stoveTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.04, 0.75),
    makeGlossy('#09090b', 0.15, 0.5),
  );
  stoveTop.position.set(1.6, 1.07, -2.1);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 0.65), steelMat);
  hood.position.set(1.6, 2.45, -2.18);
  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.5), steelMat);
  sinkBasin.position.set(0.2, 1.07, -2.1);
  root.add(counterBack, topBack, stoveTop, hood, sinkBasin);

  // Tall Stainless Fridge on Left
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.15, 0.95), steelMat);
  fridge.position.set(-2.35, 1.2, -2.02);
  const fridgeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.06), counterMat);
  fridgeHandle.position.set(-1.98, 1.35, -1.52);
  root.add(fridge, fridgeHandle);

  // Center Kitchen Island + 3 Barstools
  const island = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.88, 1.05), cabMat);
  island.position.set(0.2, 0.56, 0.15);
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 1.18), counterMat);
  islandTop.position.set(0.2, 1.02, 0.15);
  root.add(island, islandTop);

  [-0.7, 0.2, 1.1].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 8), steelMat);
    leg.position.set(sx, 0.43, 0.95);
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.07, 14),
      makePBR({ color: '#ea580c', roughness: 0.6 }),
    );
    seat.position.set(sx, 0.76, 0.95);
    root.add(leg, seat);
  });

  // Left Wall Pantry Shelves
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 2.2), counterMat);
  shelf.position.set(-2.85, 1.65, 0.3);
  root.add(shelf);
  return root;
}

// 3. COZY TEEN BEDROOM INTERIOR
export function createInteriorBedroom(): THREE.Group {
  const root = buildRoomShell(5.8, 5.2, 3.1, '#92400e', '#dbeafe');
  addFramedWindow(root, 0.9, 1.85, -2.42, 1.6, 1.2);
  addWallDoor(root, -2.72, 1.3, '#f8fafc', Math.PI * 0.5);

  // Cozy Rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.03, 2.0),
    makePBR({ color: '#60a5fa', roughness: 0.92 }),
  );
  rug.position.set(0.2, 0.135, 0.4);
  root.add(rug);

  // Platform Bed + Mattress + Blanket + Pillows
  const frameMat = makePBR({ color: '#451a03', roughness: 0.65 });
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.35, 2.25), frameMat);
  bedFrame.position.set(-1.6, 0.3, -1.25);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.95, 0.14), frameMat);
  headboard.position.set(-1.6, 0.7, -2.32);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.24, 2.1),
    makePBR({ color: '#f8fafc', roughness: 0.85 }),
  );
  mattress.position.set(-1.6, 0.56, -1.25);
  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.26, 1.35),
    makePBR({ color: '#2563eb', roughness: 0.8 }),
  );
  blanket.position.set(-1.6, 0.58, -0.85);
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 0.42),
    makePBR({ color: '#e2e8f0', roughness: 0.88 }),
  );
  pillow.position.set(-1.6, 0.72, -1.98);
  root.add(bedFrame, headboard, mattress, blanket, pillow);

  // Gaming Desk with Dual Glowing Monitors & Chair
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.08, 0.82),
    makePBR({ color: '#1e293b', roughness: 0.5 }),
  );
  desk.position.set(1.25, 0.86, -1.98);
  [-0.38, 0.38].forEach((ox) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.7), frameMat);
    leg.position.set(1.25 + ox * 2.1, 0.48, -1.98);
    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.44, 0.05),
      makePBR({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.8 }),
    );
    mon.position.set(1.25 + ox, 1.18, -2.14);
    root.add(leg, mon);
  });

  // Gaming Chair
  const chairMat = makePBR({ color: '#ef4444', roughness: 0.6 });
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.55), chairMat);
  chairSeat.position.set(1.25, 0.55, -1.15);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.7, 0.1), chairMat);
  chairBack.position.set(1.25, 0.92, -0.9);
  root.add(desk, chairSeat, chairBack);

  return root;
}

// 4. SCHOOL CLASSROOM INTERIOR
export function createInteriorClassroom(): THREE.Group {
  const root = buildRoomShell(7.0, 6.0, 3.4, '#d9a76a', '#fef3c7');
  addFramedWindow(root, -3.32, 1.95, -0.6, 2.0, 1.4, Math.PI * 0.5);
  addFramedWindow(root, -3.32, 1.95, 1.6, 2.0, 1.4, Math.PI * 0.5);

  // Large Green Chalkboard on Back Wall
  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.55, 0.08),
    makePBR({ color: '#78350f', roughness: 0.65 }),
  );
  boardFrame.position.set(0.2, 1.95, -2.82);
  const boardGreen = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 1.32, 0.09),
    makePBR({ color: '#14532d', roughness: 0.88 }),
  );
  boardGreen.position.set(0.2, 1.95, -2.81);
  root.add(boardFrame, boardGreen);

  // Teacher's Desk + Globe
  const woodMat = makePBR({ color: '#92400e', roughness: 0.62 });
  const tDesk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.78, 0.82), woodMat);
  tDesk.position.set(-1.7, 0.51, -1.6);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 14),
    makePBR({ color: '#0ea5e9', roughness: 0.4 }),
  );
  globe.position.set(-2.2, 1.1, -1.6);
  root.add(tDesk, globe);

  // 6 Student Desks & Chairs in 2 Rows x 3 Columns
  const seatMat = makePBR({ color: '#2563eb', roughness: 0.55 });
  const topMat = makePBR({ color: '#eab308', roughness: 0.5 });
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const dx = -1.2 + col * 1.45;
      const dz = 0.2 + row * 1.55;
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.62), topMat);
      deskTop.position.set(dx, 0.78, dz);
      const deskLeg = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.62, 0.45),
        makeGlossy('#475569', 0.3, 0.6),
      );
      deskLeg.position.set(dx, 0.43, dz);
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.44), seatMat);
      chair.position.set(dx, 0.33, dz + 0.55);
      const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.08), seatMat);
      cBack.position.set(dx, 0.68, dz + 0.74);
      root.add(deskTop, deskLeg, chair, cBack);
    }
  }
  return root;
}

// 5. MODERN CORPORATE OFFICE INTERIOR
export function createInteriorOffice(): THREE.Group {
  const root = buildRoomShell(7.0, 5.8, 3.4, '#334155', '#e2e8f0');
  addFramedWindow(root, -1.2, 1.9, -2.72, 2.4, 1.9, 0, '#7dd3fc');
  addFramedWindow(root, 1.6, 1.9, -2.72, 2.4, 1.9, 0, '#7dd3fc');

  // Glass Partition Divider on Left
  const glassWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.5, 2.8),
    makeGlass('#bae6fd', 0.38),
  );
  glassWall.position.set(-0.6, 1.37, 0.2);
  root.add(glassWall);

  // 2 Modern Executive/Workstation Desks with Glowing Monitors & Ergonomic Chairs
  const deskMat = makeGlossy('#f8fafc', 0.3, 0.1);
  const frameMat = makeGlossy('#1e293b', 0.25, 0.65);
  const monGlow = makePBR({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.75,
  });

  [
    [-2.05, -0.85],
    [1.65, -0.85],
  ].forEach(([dx, dz]) => {
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.9), deskMat);
    top.position.set(dx, 0.84, dz);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.7, 0.68), frameMat);
    legs.position.set(dx, 0.47, dz);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.48, 0.05), monGlow);
    mon.position.set(dx, 1.18, dz - 0.22);
    const chair = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.12, 0.56),
      makePBR({ color: '#0f172a', roughness: 0.6 }),
    );
    chair.position.set(dx, 0.54, dz + 0.68);
    const cBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.76, 0.1),
      makePBR({ color: '#0f172a', roughness: 0.6 }),
    );
    cBack.position.set(dx, 0.94, dz + 0.94);
    root.add(top, legs, mon, chair, cBack);
  });

  // Water Cooler & Filing Cabinet on Left Wall
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, 0.45), deskMat);
  cooler.position.set(-3.05, 0.62, 1.6);
  const jug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.48, 12),
    makeGlass('#38bdf8', 0.65),
  );
  jug.position.set(-3.05, 1.36, 1.6);
  root.add(cooler, jug);

  return root;
}

// 6. COFFEE SHOP & BAKERY INTERIOR
export function createInteriorCafe(): THREE.Group {
  const root = buildRoomShell(6.4, 5.4, 3.2, '#78350f', '#fef3c7');
  addFramedWindow(root, 0.8, 1.85, -2.52, 2.2, 1.4, 0, '#fde68a');

  // Espresso Bar Counter & Pastry Display Case
  const barMat = makePBR({ color: '#451a03', roughness: 0.7 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.96, 0.95), barMat);
  bar.position.set(-0.9, 0.6, -1.65);
  const glassCase = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.62, 0.75),
    makeGlass('#e0f2fe', 0.5),
  );
  glassCase.position.set(-0.2, 1.4, -1.65);
  const espresso = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.52, 0.55),
    makeGlossy('#cbd5e1', 0.2, 0.8),
  );
  espresso.position.set(-1.6, 1.34, -1.65);

  // Menu Chalkboard on Back Wall
  const menu = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.1, 0.08),
    makePBR({ color: '#18181b', roughness: 0.85 }),
  );
  menu.position.set(-1.6, 2.15, -2.52);
  root.add(bar, glassCase, espresso, menu);

  // Two Round Bistro Tables + Chairs
  [
    [-0.9, 0.95],
    [1.45, 0.65],
  ].forEach(([tx, tz]) => {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.25, 0.75, 10),
      makeGlossy('#1e293b', 0.3, 0.7),
    );
    ped.position.set(tx, 0.49, tz);
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.07, 16),
      makePBR({ color: '#d97706', roughness: 0.55 }),
    );
    top.position.set(tx, 0.88, tz);
    root.add(ped, top);
  });
  return root;
}

// 7. HOSPITAL CLINIC ROOM INTERIOR
export function createInteriorHospitalWard(): THREE.Group {
  const root = buildRoomShell(6.0, 5.2, 3.2, '#e2e8f0', '#f8fafc', '#38bdf8');
  addFramedWindow(root, 0.8, 1.9, -2.42, 2.0, 1.25);

  // Hospital Bed
  const frameMat = makeGlossy('#cbd5e1', 0.28, 0.65);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.42, 2.25), frameMat);
  bed.position.set(-1.35, 0.38, -1.05);
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.22, 2.12),
    makePBR({ color: '#bae6fd', roughness: 0.75 }),
  );
  sheet.position.set(-1.35, 0.66, -1.05);
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.14, 0.42),
    makePBR({ color: '#ffffff', roughness: 0.85 }),
  );
  pillow.position.set(-1.35, 0.82, -1.85);
  root.add(bed, sheet, pillow);

  // Vital Signs Monitor Stand + Glowing Green ECG Screen
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.2, 1.35, 10), frameMat);
  stand.position.set(-0.2, 0.79, -1.85);
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.44, 0.14),
    makePBR({ color: '#0f172a', roughness: 0.4 }),
  );
  monitor.position.set(-0.2, 1.55, -1.85);
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.32, 0.02),
    makePBR({ color: '#4ade80', emissive: '#22c55e', emissiveIntensity: 1.1 }),
  );
  screen.position.set(-0.2, 1.55, -1.77);

  // Doctor's Desk & Red Cross Sign
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.78, 0.72),
    makePBR({ color: '#f1f5f9', roughness: 0.5 }),
  );
  desk.position.set(1.5, 0.51, -1.4);
  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.56, 0.06),
    makePBR({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.5 }),
  );
  crossV.position.set(-1.4, 2.15, -2.42);
  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.18, 0.06),
    makePBR({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.5 }),
  );
  crossH.position.set(-1.4, 2.15, -2.42);
  root.add(stand, monitor, screen, desk, crossV, crossH);
  return root;
}

// 8. FUTURISTIC TECH LAB / CONTROL ROOM INTERIOR
export function createInteriorTechLab(): THREE.Group {
  const root = buildRoomShell(6.6, 5.6, 3.4, '#0f172a', '#1e293b', '#38bdf8');
  const rackMat = makeGlossy('#09090b', 0.3, 0.7);
  const cyanGlow = makePBR({
    color: '#67e8f9',
    emissive: '#06b6d4',
    emissiveIntensity: 1.4,
  });

  // Glowing Floor Grid Strip
  const gridStrip = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.02, 0.12), cyanGlow);
  gridStrip.position.set(0, 0.13, 0.2);
  root.add(gridStrip);

  // Mainframe Server Racks along Back Wall
  [-2.2, -1.35, 1.45, 2.3].forEach((rx) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 0.65), rackMat);
    rack.position.set(rx, 1.32, -2.35);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.04), cyanGlow);
    led.position.set(rx, 2.0, -2.0);
    const led2 = led.clone();
    led2.position.y = 1.4;
    root.add(rack, led, led2);
  });

  // Central Holo-Table with Spinning Hologram Sphere
  const holoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.25, 0.72, 12),
    makeGlossy('#334155', 0.25, 0.72),
  );
  holoBase.position.set(0, 0.48, -0.35);
  const holoMat = makePBR({
    color: '#38bdf8',
    emissive: '#0ea5e9',
    emissiveIntensity: 1.3,
  });
  holoMat.wireframe = true;
  const holoOrb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.48, 1),
    holoMat,
  );
  holoOrb.position.set(0, 1.45, -0.35);
  root.add(holoBase, holoOrb);

  attachRig(root, {
    spinMeshes: [{ mesh: holoOrb, speed: 1.1, axis: 'y' }],
  });
  return root;
}
