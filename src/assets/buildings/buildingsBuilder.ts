import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { getAwningTexture, getBarkTexture } from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';

function addWindow(parent: THREE.Group, x: number, y: number, z: number, rotY = 0) {
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.08),
    makePBR({ color: '#f8fafc', roughness: 0.55 }),
  );
  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.1),
    makePBR({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 0.35, roughness: 0.2 }),
  );
  const win = new THREE.Group();
  win.add(frame, pane);
  win.position.set(x, y, z);
  win.rotation.y = rotY;
  parent.add(win);
}

export function createHouse(): THREE.Group {
  const root = new THREE.Group();
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.6, 2.0),
    makePBR({ color: '#f5e6d3', roughness: 0.78 }),
  );
  walls.position.y = 0.8;
  walls.userData.isPrimaryTint = true;
  root.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.85, 1.15, 4),
    makePBR({ color: '#c2410c', roughness: 0.72 }),
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.15;
  root.add(roof);

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.7, 0.32),
    makePBR({ color: '#78716c', roughness: 0.85 }),
  );
  chimney.position.set(0.55, 2.3, -0.35);
  root.add(chimney);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.88, 0.08),
    makePBR({ color: '#7c2d12', roughness: 0.65 }),
  );
  door.position.set(0, 0.44, 1.01);
  root.add(door);

  addWindow(root, -0.62, 0.95, 1.01);
  addWindow(root, 0.62, 0.95, 1.01);
  addWindow(root, 1.11, 0.95, 0, Math.PI / 2);

  attachRig(root, {});
  return root;
}

export function createBarn(): THREE.Group {
  const root = new THREE.Group();
  const barnRed = makePBR({ color: '#b91c1c', roughness: 0.74 });
  const trimWhite = makePBR({ color: '#f8fafc', roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.85, 3.2), barnRed);
  body.position.y = 0.925;
  body.userData.isPrimaryTint = true;
  root.add(body);

  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.65, 3.35, 6),
    makePBR({ color: '#334155', roughness: 0.8 }),
  );
  roof.rotation.x = Math.PI / 2;
  roof.scale.set(1.05, 1, 0.65);
  roof.position.y = 1.95;
  root.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 0.08), trimWhite);
  door.position.set(0, 0.58, 1.61);
  root.add(door);

  const loft = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.08), trimWhite);
  loft.position.set(0, 1.75, 1.62);
  root.add(loft);

  attachRig(root, {});
  return root;
}

export function createSchool(): THREE.Group {
  const root = new THREE.Group();
  const brick = makePBR({ color: '#d97706', roughness: 0.76 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 2.2), brick);
  body.position.y = 1.0;
  body.userData.isPrimaryTint = true;
  root.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.25, 2.4),
    makePBR({ color: '#475569', roughness: 0.75 }),
  );
  roof.position.y = 2.1;
  root.add(roof);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.95, 0.8), brick);
  tower.position.y = 2.6;
  root.add(tower);

  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 0.75, 4),
    makePBR({ color: '#1e293b', roughness: 0.65 }),
  );
  spire.rotation.y = Math.PI / 4;
  spire.position.y = 3.45;
  root.add(spire);

  const clock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16),
    makeGlossy('#ffffff', 0.2, 0.1),
  );
  clock.rotation.x = Math.PI / 2;
  clock.position.set(0, 2.65, 0.42);
  root.add(clock);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.0, 0.08),
    makePBR({ color: '#7c2d12', roughness: 0.65 }),
  );
  door.position.set(0, 0.5, 1.11);
  root.add(door);

  addWindow(root, -1.05, 1.1, 1.11);
  addWindow(root, 1.05, 1.1, 1.11);

  attachRig(root, {});
  return root;
}

export function createShop(): THREE.Group {
  const root = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.9, 2.2),
    makePBR({ color: '#0284c7', roughness: 0.7 }),
  );
  body.position.y = 0.95;
  body.userData.isPrimaryTint = true;
  root.add(body);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.12, 0.85),
    makePBR({ color: '#ffffff', map: getAwningTexture('#dc2626', '#fef3c7'), roughness: 0.65 }),
  );
  awning.position.set(0, 1.32, 1.42);
  awning.rotation.x = 0.28;
  root.add(awning);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.08), makeGlass('#bae6fd', 0.55));
  glass.position.set(-0.45, 0.68, 1.11);
  root.add(glass);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 1.05, 0.08),
    makePBR({ color: '#fef3c7', roughness: 0.55 }),
  );
  door.position.set(0.65, 0.525, 1.11);
  root.add(door);

  attachRig(root, {});
  return root;
}

export function createBridge(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#ffffff', map: getBarkTexture('#92613a'), roughness: 0.82 });
  const stone = makePBR({ color: '#64748b', roughness: 0.88 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.5), wood);
  deck.position.y = 0.48;
  deck.userData.isPrimaryTint = true;
  root.add(deck);

  [-1.65, 1.65].forEach((x) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, 1.45), stone);
    pier.position.set(x, 0.26, 0);
    root.add(pier);
  });

  [-0.68, 0.68].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.08), wood);
    rail.position.set(0, 0.95, z);
    root.add(rail);
    for (let x = -1.6; x <= 1.6; x += 0.8) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.5, 0.09), wood);
      post.position.set(x, 0.72, z);
      root.add(post);
    }
  });

  attachRig(root, {});
  return root;
}

export function createRoad(): THREE.Group {
  const root = new THREE.Group();
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.08, 8.0),
    makePBR({ color: '#334155', roughness: 0.88 }),
  );
  asphalt.position.y = 0.04;
  asphalt.userData.isPrimaryTint = true;
  root.add(asphalt);

  const stripeMat = makePBR({ color: '#facc15', roughness: 0.6 });
  for (let z = -3.2; z <= 3.2; z += 1.6) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.85), stripeMat);
    dash.position.set(0, 0.045, z);
    root.add(dash);
  }
  attachRig(root, {});
  return root;
}

export function createBench(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#9a6539', roughness: 0.75 });
  const iron = makeGlossy('#1e293b', 0.35, 0.75);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.55), wood);
  seat.position.y = 0.45;
  seat.userData.isPrimaryTint = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.07), wood);
  back.position.set(0, 0.76, -0.24);
  back.rotation.x = -0.15;
  root.add(seat, back);

  [-0.68, 0.68].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.5), iron);
    leg.position.set(x, 0.225, 0);
    root.add(leg);
  });
  attachRig(root, {});
  return root;
}

export function createFence(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#a67449', roughness: 0.85 });
  [-1.0, 0, 1.0].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), wood);
    post.position.set(x, 0.475, 0);
    post.userData.isPrimaryTint = true;
    root.add(post);
  });
  [0.32, 0.68].forEach((y) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.07), wood);
    rail.position.set(0, y, 0.05);
    rail.userData.isPrimaryTint = true;
    root.add(rail);
  });
  attachRig(root, {});
  return root;
}

export function createStreetlight(): THREE.Group {
  const root = new THREE.Group();
  const iron = makeGlossy('#1e293b', 0.35, 0.75);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 3.2, 12), iron);
  pole.position.y = 1.6;
  pole.userData.isPrimaryTint = true;
  root.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.07), iron);
  arm.position.set(0.32, 3.15, 0);
  root.add(arm);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    makePBR({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 1.0, roughness: 0.2 }),
  );
  lamp.position.set(0.64, 3.0, 0);
  root.add(lamp);

  attachRig(root, {});
  return root;
}

export function createFurniture(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#925e34', roughness: 0.65 });

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 20), wood);
  top.position.y = 0.72;
  top.userData.isPrimaryTint = true;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 0.7, 14), wood);
  leg.position.y = 0.35;
  root.add(top, leg);

  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.24, 12),
    makeGlossy('#dc2626', 0.2, 0.1),
  );
  vase.position.y = 0.88;
  root.add(vase);

  [-1.05, 1.05].forEach((x) => {
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), wood);
    chairSeat.position.set(x, 0.42, 0);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.42), wood);
    chairBack.position.set(x + Math.sign(x) * 0.18, 0.65, 0);
    const chairLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.4, 10), wood);
    chairLeg.position.set(x, 0.2, 0);
    root.add(chairSeat, chairBack, chairLeg);
  });

  attachRig(root, {});
  return root;
}

export function createSign(): THREE.Group {
  const root = new THREE.Group();
  const wood = makePBR({ color: '#a16207', roughness: 0.8 });
  const board = makePBR({ color: '#fef3c7', roughness: 0.75 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.8, 10), wood);
  post.position.y = 0.9;
  post.userData.isPrimaryTint = true;
  root.add(post);

  const sign1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.06), board);
  sign1.position.set(0.15, 1.55, 0.06);
  sign1.rotation.y = 0.25;
  const sign2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.06), board);
  sign2.position.set(-0.15, 1.25, -0.06);
  sign2.rotation.y = -0.35;
  root.add(sign1, sign2);

  attachRig(root, {});
  return root;
}

export function createCampfire(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { flameMeshes: [] };
  const stoneMat = makePBR({ color: '#78716c', roughness: 0.88, flatShading: true });
  const logMat = makePBR({ color: '#5c3c24', roughness: 0.9 });
  const flameMat = makePBR({
    color: '#f97316',
    emissive: '#fb923c',
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stoneMat);
    stone.position.set(Math.cos(a) * 0.45, 0.1, Math.sin(a) * 0.45);
    root.add(stone);
  }
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.65, 8), logMat);
    log.rotation.set(0.95, (i / 3) * Math.PI * 2, 0);
    log.position.y = 0.18;
    root.add(log);
  }
  for (let i = 0; i < 3; i++) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16 - i * 0.03, 0.46 + i * 0.08, 7), flameMat);
    flame.position.set((i - 1) * 0.08, 0.35 + i * 0.06, (i % 2 - 0.5) * 0.06);
    root.add(flame);
    rig.flameMeshes?.push(flame);
  }

  attachRig(root, rig);
  return root;
}
