import * as THREE from 'three';
import { enableShadows, makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { attachRig } from '../rigHelpers';
import { EXTRA_PROP_SPECS, MorePropSpec } from './morePropsRoster';

function matPrimary(color: string, roughness = 0.55, metalness = 0.08) {
  return makePBR({ color, roughness, metalness });
}

function addBox(
  root: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tint = false,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (tint) m.userData.isPrimaryTint = true;
  root.add(m);
  return m;
}

function addCyl(
  root: THREE.Group,
  rt: number,
  rb: number,
  h: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tint = false,
  segs = 14,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  m.position.set(x, y, z);
  if (tint) m.userData.isPrimaryTint = true;
  root.add(m);
  return m;
}

function buildKitchenCounter(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.8, 0.92, 0.9];
  const bodyMat = matPrimary(spec.color, 0.62);
  const topMat = makeGlossy(spec.accent, 0.2, 0.12);
  const metal = makeGlossy('#cbd5e1', 0.18, 0.85);

  addBox(root, w * 0.92, 0.08, d * 0.84, 0, 0.04, 0, makePBR({ color: '#1e293b', roughness: 0.7 }));
  addBox(root, w * 0.96, h - 0.14, d * 0.9, 0, (h - 0.14) / 2 + 0.08, 0, bodyMat, true);
  addBox(root, w, 0.07, d, 0, h - 0.035, 0, topMat);

  // Cabinet doors & handles
  const doors = w > 1.7 ? 3 : 2;
  for (let i = 0; i < doors; i++) {
    const dx = -w * 0.34 + i * ((w * 0.68) / Math.max(1, doors - 1));
    addBox(root, (w * 0.78) / doors, h * 0.62, 0.03, dx, h * 0.46, d * 0.46, bodyMat);
    addBox(root, 0.025, 0.14, 0.03, dx + 0.06, h * 0.5, d * 0.48, metal);
  }

  if (spec.variant === 'sink') {
    addBox(root, w * 0.48, 0.06, d * 0.56, 0, h - 0.02, 0, metal);
    addCyl(root, 0.022, 0.026, 0.24, 0, h + 0.12, -d * 0.3, metal);
    addBox(root, 0.04, 0.03, 0.14, 0, h + 0.23, -d * 0.23, metal);
  } else if (spec.variant === 'checkout') {
    addBox(root, w * 0.56, 0.03, d * 0.46, -w * 0.14, h + 0.015, 0, makePBR({ color: '#0f172a', roughness: 0.8 }));
    addBox(root, 0.36, 0.26, 0.24, w * 0.28, h + 0.13, 0, makePBR({ color: '#1e293b', roughness: 0.4 }));
  } else {
    addBox(root, w * 0.18, 0.04, d * 0.28, -w * 0.26, h + 0.02, 0, makePBR({ color: '#92400e', roughness: 0.7 }));
  }
  return root;
}

function buildStool(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.48, 0.8, 0.48];
  const seatMat = matPrimary(spec.color, 0.58);
  const legMat = makeGlossy(spec.accent, 0.28, 0.75);

  if (spec.variant === 'camp') {
    addBox(root, w * 0.92, 0.05, d * 0.84, 0, 0.42, 0, seatMat, true);
    addBox(root, w * 0.92, 0.46, 0.05, 0, 0.68, -d * 0.4, seatMat, true);
    [-w * 0.42, w * 0.42].forEach((lx) => {
      [-d * 0.38, d * 0.38].forEach((lz) => {
        addCyl(root, 0.02, 0.02, 0.42, lx, 0.21, lz, legMat);
      });
      addBox(root, 0.05, 0.04, d * 0.75, lx, 0.56, 0, legMat);
    });
  } else {
    addCyl(root, w * 0.48, w * 0.45, 0.08, 0, h - 0.04, 0, seatMat, true);
    addCyl(root, 0.032, 0.038, h - 0.08, 0, (h - 0.08) / 2, 0, legMat);
    addCyl(root, w * 0.42, w * 0.46, 0.04, 0, 0.02, 0, legMat);
    const footRing = new THREE.Mesh(new THREE.TorusGeometry(w * 0.34, 0.018, 8, 20), legMat);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.y = h * 0.32;
    root.add(footRing);
  }
  return root;
}

function buildApplianceBox(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.7, 0.6, 0.55];
  const bodyMat = matPrimary(spec.color, 0.34, 0.28);
  const darkMat = makeGlossy(spec.accent, 0.18, 0.4);

  addBox(root, w, h, d, 0, h / 2, 0, bodyMat, true);

  if (spec.variant === 'washer' || spec.variant === 'dryer') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.28, 0.032, 10, 22), darkMat);
    ring.position.set(0, h * 0.44, d * 0.51);
    const drumGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.25, w * 0.25, 0.03, 18),
      makeGlass('#38bdf8', 0.48),
    );
    drumGlass.rotation.x = Math.PI / 2;
    drumGlass.position.set(0, h * 0.44, d * 0.5);
    addBox(root, w * 0.88, h * 0.14, 0.03, 0, h * 0.86, d * 0.5, darkMat);
    root.add(ring, drumGlass);
  } else if (spec.variant === 'microwave') {
    addBox(root, w * 0.64, h * 0.68, 0.03, -w * 0.12, h * 0.5, d * 0.5, makeGlass('#0f172a', 0.72));
    addBox(root, w * 0.18, h * 0.72, 0.03, w * 0.34, h * 0.5, d * 0.5, darkMat);
  } else if (spec.variant === 'toaster') {
    [-0.06, 0.06].forEach((tz) => {
      addBox(root, w * 0.66, 0.04, 0.045, 0, h + 0.01, tz, makePBR({ color: spec.accent, roughness: 0.75 }));
    });
    addBox(root, 0.04, 0.04, 0.05, w * 0.51, h * 0.65, 0, darkMat);
  } else if (spec.variant === 'projector') {
    addCyl(root, 0.06, 0.07, 0.08, w * 0.15, h * 0.55, d * 0.52, makeGlass('#38bdf8', 0.65));
    root.children[root.children.length - 1].rotation.x = Math.PI / 2;
  } else {
    addBox(root, w * 0.8, h * 0.4, 0.03, 0, h * 0.55, d * 0.5, darkMat);
    addBox(root, w * 0.6, 0.03, 0.1, 0, h * 0.96, d * 0.35, makePBR({ color: '#f8fafc', roughness: 0.6 }));
  }
  return root;
}

function buildApplianceCylinder(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.32, 0.46, 0.32];
  const r = w * 0.45;
  const bodyMat = matPrimary(spec.color, 0.28, 0.25);
  const lidMat = makeGlossy(spec.accent, 0.18, 0.3);

  addCyl(root, r * 0.95, r, h * 0.35, 0, h * 0.175, 0, bodyMat, true);
  if (spec.variant === 'blender') {
    addCyl(root, r * 0.92, r * 0.72, h * 0.58, 0, h * 0.64, 0, makeGlass(spec.accent, 0.55));
    addCyl(root, r * 0.95, r * 0.95, 0.04, 0, h * 0.95, 0, bodyMat);
  } else {
    addCyl(root, r * 0.88, r * 0.98, h * 0.56, 0, h * 0.62, 0, bodyMat, true);
    addCyl(root, r * 0.72, r * 0.88, h * 0.12, 0, h * 0.94, 0, lidMat);
    addBox(root, 0.03, h * 0.42, 0.08, r * 1.05, h * 0.58, 0, lidMat);
  }
  return root;
}

function buildApplianceTall(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.4, 0.52, 0.42];
  const bodyMat = matPrimary(spec.color, 0.3, 0.35);
  const metal = makeGlossy(spec.accent, 0.16, 0.85);

  addBox(root, w, h * 0.18, d, 0, h * 0.09, 0, bodyMat, true);
  addBox(root, w * 0.88, h * 0.68, d * 0.42, 0, h * 0.52, -d * 0.26, bodyMat, true);
  addBox(root, w * 0.88, h * 0.24, d * 0.75, 0, h * 0.88, 0, bodyMat, true);
  addCyl(root, w * 0.28, w * 0.24, h * 0.34, 0, h * 0.36, d * 0.14, metal);
  return root;
}

function buildCookware(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.46, 0.28, 0.5];
  const r = w * 0.45;
  const potMat = matPrimary(spec.color, 0.28, 0.72);
  const accentMat = makeGlossy(spec.accent, 0.35, 0.25);

  addCyl(root, r, r * 0.92, h, 0, h * 0.5, 0, potMat, true);
  addCyl(root, r * 0.92, r * 0.92, 0.03, 0, h * 0.86, 0, makePBR({ color: '#f59e0b', roughness: 0.35 }));
  if (spec.variant === 'pan') {
    addBox(root, 0.045, 0.035, r * 1.4, 0, h * 0.65, -r * 1.55, accentMat);
  } else {
    addCyl(root, r * 0.85, r, 0.05, 0, h + 0.025, 0, accentMat);
    addCyl(root, 0.03, 0.04, 0.05, 0, h + 0.07, 0, accentMat);
  }
  return root;
}

function buildDishCup(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.22, 0.28, 0.22];
  const r = w * 0.46;
  const bodyMat =
    spec.variant === 'goblet' || spec.variant === 'pitcher'
      ? makeGlass(spec.color, 0.52)
      : makeGlossy(spec.color, 0.22, spec.variant === 'can' ? 0.82 : 0.1);
  const accentMat = makeGlossy(spec.accent, 0.25, 0.2);

  if (spec.variant === 'goblet') {
    addCyl(root, r * 0.65, r * 0.72, 0.025, 0, 0.0125, 0, bodyMat);
    addCyl(root, 0.015, 0.02, h * 0.42, 0, h * 0.22, 0, bodyMat);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), bodyMat);
    bowl.position.y = h * 0.66;
    bowl.userData.isPrimaryTint = true;
    root.add(bowl);
    addCyl(root, r * 0.8, r * 0.6, h * 0.14, 0, h * 0.58, 0, accentMat);
  } else {
    const cup = addCyl(root, r, r * 0.88, h * 0.88, 0, h * 0.44, 0, bodyMat, true);
    if (spec.variant === 'teapot') {
      cup.scale.set(1.15, 0.85, 1.15);
      addCyl(root, 0.025, 0.04, h * 0.45, r * 1.1, h * 0.55, 0, bodyMat);
      root.children[root.children.length - 1].rotation.z = -0.65;
    }
    if (spec.variant === 'mug' || spec.variant === 'pitcher' || spec.variant === 'teapot') {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(h * 0.22, 0.018, 8, 16, Math.PI), bodyMat);
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(-r * 0.96, h * 0.48, 0);
      root.add(handle);
    }
    addCyl(root, r * 0.92, r * 0.92, 0.02, 0, h * 0.86, 0, accentMat);
  }
  return root;
}

function buildFoodPlatter(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.56, 0.12, 0.42];
  const baseMat = matPrimary(spec.color, 0.65);
  const topMat = matPrimary(spec.accent, 0.5);

  addBox(root, w, h * 0.45, d, 0, h * 0.225, 0, baseMat, true);

  if (spec.variant === 'pizza') {
    const pie = addCyl(root, w * 0.42, w * 0.42, 0.03, 0, h * 0.55, 0, makePBR({ color: '#f59e0b', roughness: 0.55 }));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addCyl(root, 0.035, 0.035, 0.015, Math.cos(a) * 0.12, h * 0.72, Math.sin(a) * 0.12, makePBR({ color: '#dc2626', roughness: 0.4 }));
    }
    void pie;
  } else if (spec.variant === 'donuts' || spec.variant === 'fruit') {
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 0; j++) {
        const item =
          spec.variant === 'donuts'
            ? new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.025, 8, 16), topMat)
            : new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), i % 2 === 0 ? topMat : makePBR({ color: '#facc15', roughness: 0.4 }));
        item.rotation.x = spec.variant === 'donuts' ? Math.PI / 2 : 0;
        item.position.set(i * 0.14, h * 0.7, (j + 0.5) * 0.14);
        root.add(item);
      }
    }
  } else {
    addBox(root, w * 0.72, h * 0.55, d * 0.62, 0, h * 0.68, 0, topMat);
    addBox(root, w * 0.35, h * 0.35, d * 0.35, w * 0.15, h * 0.92, 0, makePBR({ color: '#22c55e', roughness: 0.5 }));
  }
  return root;
}

function buildCakeTier(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.46, 0.46, 0.46];
  const r = w * 0.45;
  const baseMat = matPrimary(spec.color, 0.6);
  const accentMat = matPrimary(spec.accent, 0.5);

  if (spec.variant === 'cone') {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.75, h * 0.58, 14), accentMat);
    cone.rotation.x = Math.PI;
    cone.position.y = h * 0.29;
    root.add(cone);
    [
      [0, h * 0.6, 0],
      [-0.04, h * 0.78, 0.02],
      [0.04, h * 0.88, -0.02],
    ].forEach(([sx, sy, sz], i) => {
      const scoop = new THREE.Mesh(
        new THREE.SphereGeometry(r * 0.68, 14, 12),
        i === 0 ? baseMat : makePBR({ color: i === 1 ? '#fef3c7' : '#38bdf8', roughness: 0.5 }),
      );
      scoop.position.set(sx, sy, sz);
      if (i === 0) scoop.userData.isPrimaryTint = true;
      root.add(scoop);
    });
  } else if (spec.variant === 'burger') {
    addCyl(root, r, r, 0.06, 0, 0.04, 0, baseMat, true);
    addCyl(root, r * 1.04, r * 1.04, 0.05, 0, 0.095, 0, makePBR({ color: '#451a03', roughness: 0.75 }));
    addCyl(root, r * 1.06, r * 1.06, 0.025, 0, 0.135, 0, accentMat);
    const topBun = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), baseMat);
    topBun.scale.set(1, 0.55, 1);
    topBun.position.y = 0.15;
    topBun.userData.isPrimaryTint = true;
    root.add(topBun);
  } else {
    addCyl(root, r, r, h * 0.42, 0, h * 0.21, 0, baseMat, true);
    addCyl(root, r * 0.7, r * 0.7, h * 0.34, 0, h * 0.59, 0, makePBR({ color: '#ffffff', roughness: 0.45 }));
    addCyl(root, 0.015, 0.015, h * 0.22, 0, h * 0.86, 0, accentMat);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      makePBR({ color: '#fde047', emissive: '#f97316', emissiveIntensity: 1 }),
    );
    flame.position.y = h * 0.98;
    root.add(flame);
  }
  return root;
}

function buildStorageRack(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.8, 0.9, 0.4];
  const frameMat = matPrimary(spec.color, 0.6);
  const itemMat = makeGlossy(spec.accent, 0.3, 0.15);

  [-w * 0.44, w * 0.44].forEach((sx) => {
    addBox(root, 0.05, h, d * 0.88, sx, h / 2, 0, frameMat, true);
  });
  for (let row = 0; row < 3; row++) {
    const sy = 0.16 + row * (h * 0.32);
    addBox(root, w * 0.94, 0.04, d * 0.9, 0, sy, 0, frameMat, true);
    for (let col = -1; col <= 1; col++) {
      addCyl(root, 0.055, 0.055, 0.18, col * w * 0.24, sy + 0.11, 0, itemMat);
    }
  }
  return root;
}

function buildBedFrame(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.35, 1.75, 2.15];
  const woodMat = matPrimary(spec.color, 0.58);
  const quiltMat = matPrimary(spec.accent, 0.82);
  const pillowMat = makePBR({ color: '#ffffff', roughness: 0.85 });

  [
    [-w * 0.46, -d * 0.46],
    [w * 0.46, -d * 0.46],
    [-w * 0.46, d * 0.46],
    [w * 0.46, d * 0.46],
  ].forEach(([px, pz]) => {
    addBox(root, 0.08, h, 0.08, px, h / 2, pz, woodMat, true);
  });

  [0.42, 1.24].forEach((by) => {
    addBox(root, w * 0.92, 0.08, d * 0.92, 0, by, 0, woodMat, true);
    addBox(root, w * 0.86, 0.16, d * 0.86, 0, by + 0.12, 0, quiltMat);
    addBox(root, w * 0.52, 0.1, 0.32, 0, by + 0.23, -d * 0.32, pillowMat);
  });
  // Ladder on side
  [-d * 0.25, -d * 0.05].forEach((lz) => {
    addBox(root, 0.04, h * 0.85, 0.04, w * 0.48, h * 0.44, lz, woodMat);
  });
  return root;
}

function buildCabinetDrawer(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.9, 1.2, 0.56];
  const bodyMat = matPrimary(spec.color, 0.52, spec.variant === 'filing' || spec.variant === 'server' ? 0.45 : 0.08);
  const trimMat = makeGlossy(spec.accent, 0.22, 0.72);

  addBox(root, w, h, d, 0, h / 2, 0, bodyMat, true);
  if (spec.variant === 'clock') {
    const face = addCyl(root, w * 0.3, w * 0.3, 0.04, 0, h * 0.78, d * 0.51, trimMat);
    face.rotation.x = Math.PI / 2;
    addBox(root, w * 0.55, h * 0.45, 0.03, 0, h * 0.36, d * 0.51, makeGlass('#bae6fd', 0.45));
  } else {
    const drawers = h > 1.4 ? 4 : 3;
    for (let i = 0; i < drawers; i++) {
      const dy = h * 0.2 + i * ((h * 0.65) / drawers);
      addBox(root, w * 0.84, (h * 0.52) / drawers, 0.03, 0, dy, d * 0.5, bodyMat);
      addBox(root, w * 0.22, 0.03, 0.04, 0, dy, d * 0.52, trimMat);
    }
  }
  return root;
}

function buildMirrorStand(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.8, 1.48, 0.4];
  const frameMat = makeGlossy(spec.color, 0.24, 0.65);
  const glassMat = makeGlossy(spec.accent, 0.05, 0.94);

  if (spec.variant === 'vanity') {
    addBox(root, w, 0.07, d, 0, 0.76, 0, frameMat, true);
    [-w * 0.42, w * 0.42].forEach((lx) => {
      [-d * 0.4, d * 0.4].forEach((lz) => {
        addBox(root, 0.05, 0.74, 0.05, lx, 0.37, lz, frameMat);
      });
    });
    const mirror = addCyl(root, w * 0.34, w * 0.34, 0.04, 0, 1.15, -d * 0.38, frameMat, true);
    mirror.rotation.x = Math.PI / 2;
    const g = addCyl(root, w * 0.29, w * 0.29, 0.045, 0, 1.15, -d * 0.375, glassMat);
    g.rotation.x = Math.PI / 2;
  } else {
    const oval = new THREE.Mesh(new THREE.TorusGeometry(w * 0.38, 0.045, 12, 28), frameMat);
    oval.scale.set(1, 1.55, 1);
    oval.position.set(0, h * 0.56, 0);
    oval.userData.isPrimaryTint = true;
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.37, w * 0.37, 0.03, 24), glassMat);
    mirror.rotation.x = Math.PI / 2;
    mirror.scale.set(1, 1, 1.55);
    mirror.position.set(0, h * 0.56, 0);
    root.add(oval, mirror);
    addBox(root, w * 0.65, 0.05, d, 0, 0.025, 0, frameMat);
  }
  return root;
}

function buildLampHanging(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [1.0, 1.0, 1.0];
  const metal = makeGlossy(spec.color, 0.2, 0.78);
  const accent = makePBR({
    color: spec.accent,
    emissive: spec.variant === 'chandelier' ? spec.accent : '#000000',
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  addCyl(root, 0.03, 0.03, h * 0.65, 0, h * 0.66, 0, metal);
  const rotor = new THREE.Group();
  rotor.position.y = h * 0.32;
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), metal);
  hub.userData.isPrimaryTint = true;
  rotor.add(hub);

  const count = spec.variant === 'fan' ? 4 : 6;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, 0.03, 0.12), accent);
    arm.position.set(Math.cos(a) * w * 0.25, 0, Math.sin(a) * w * 0.25);
    arm.rotation.y = -a;
    rotor.add(arm);
  }
  root.add(rotor);

  if (spec.spin) {
    attachRig(root, { spinMeshes: [{ mesh: rotor, speed: 2.2, axis: 'y' }] });
  }
  return root;
}

function buildLampWall(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const metal = makeGlossy(spec.color, 0.22, 0.8);
  const bulb = makePBR({ color: spec.accent, emissive: spec.accent, emissiveIntensity: 0.85, roughness: 0.2 });
  addBox(root, 0.14, 0.22, 0.04, 0, 0.22, -0.1, metal, true);
  addBox(root, 0.04, 0.04, 0.14, 0, 0.22, -0.02, metal);
  addCyl(root, 0.1, 0.06, 0.16, 0, 0.32, 0.06, bulb);
  return root;
}

function buildFireplace(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.65, 1.45, 0.68];
  const brick = matPrimary(spec.color, 0.84);
  const wood = makePBR({ color: '#78350f', roughness: 0.6 });
  const fire = makePBR({ color: spec.accent, emissive: spec.accent, emissiveIntensity: 1.1, roughness: 0.2 });

  addBox(root, w, 0.12, d, 0, 0.06, 0, brick, true);
  addBox(root, w * 0.26, h * 0.8, d * 0.85, -w * 0.34, h * 0.46, 0, brick, true);
  addBox(root, w * 0.26, h * 0.8, d * 0.85, w * 0.34, h * 0.46, 0, brick, true);
  addBox(root, w * 0.94, h * 0.32, d * 0.85, 0, h * 0.84, 0, brick, true);
  addBox(root, w * 1.06, 0.08, d * 0.95, 0, h * 0.68, 0.04, wood);
  for (let i = -1; i <= 1; i++) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 8), fire);
    flame.position.set(i * 0.14, 0.28, 0.05);
    root.add(flame);
  }
  return root;
}

function buildCushionSoft(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.7, 0.5, 0.7];
  const fabric = matPrimary(spec.color, 0.88);
  const piping = matPrimary(spec.accent, 0.78);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), fabric);
  body.scale.set(w, h, d);
  body.position.y = h * 0.5;
  body.userData.isPrimaryTint = true;
  const trim = new THREE.Mesh(new THREE.TorusGeometry(w * 0.38, 0.025, 8, 22), piping);
  trim.rotation.x = Math.PI / 2;
  trim.scale.set(1, d / w, 1);
  trim.position.y = h * 0.48;
  root.add(body, trim);
  return root;
}

function buildCoatStand(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [, h] = spec.dims ?? [0.56, 1.78, 0.56];
  const wood = matPrimary(spec.color, 0.52);
  const accent = matPrimary(spec.accent, 0.68);
  addCyl(root, 0.24, 0.28, 0.06, 0, 0.03, 0, wood, true);
  addCyl(root, 0.045, 0.06, h * 0.9, 0, h * 0.48, 0, wood, true);
  if (spec.variant === 'mannequin') {
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.58, 14), accent);
    torso.scale.set(1.2, 1, 0.72);
    torso.position.y = h * 0.72;
    root.add(torso);
  } else {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const hook = addBox(root, 0.18, 0.03, 0.03, Math.cos(a) * 0.1, h * 0.88, Math.sin(a) * 0.1, accent);
      hook.rotation.y = -a;
      hook.rotation.z = 0.45;
    }
  }
  return root;
}

function buildBathroomFixture(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.1, 0.9, 0.9];
  const ceramic = makeGlossy(spec.color, 0.14, 0.06);
  const chrome = makeGlossy(spec.accent, 0.15, 0.88);

  if (spec.variant === 'shower') {
    addBox(root, w, 0.1, d, 0, 0.05, 0, ceramic, true);
    addBox(root, 0.04, h, d, -w / 2, h / 2, 0, makeGlass(spec.color, 0.4));
    addBox(root, w, h, 0.04, 0, h / 2, d / 2, makeGlass(spec.color, 0.4));
    addCyl(root, 0.08, 0.04, 0.06, 0, h * 0.88, -d * 0.35, chrome);
  } else if (spec.variant === 'tub') {
    addBox(root, w, h * 0.75, d, 0, h * 0.5, 0, ceramic, true);
    addBox(root, w * 0.82, 0.08, d * 0.75, 0, h * 0.86, 0, makeGlass('#38bdf8', 0.55));
    [-w * 0.38, w * 0.38].forEach((lx) => {
      [-d * 0.34, d * 0.34].forEach((lz) => addCyl(root, 0.04, 0.03, 0.16, lx, 0.08, lz, chrome));
    });
  } else {
    addCyl(root, w * 0.32, w * 0.24, h * 0.55, 0, h * 0.275, 0, ceramic, true);
    addBox(root, w * 0.84, 0.18, d * 0.82, 0, h * 0.62, 0, ceramic, true);
    addBox(root, w * 0.74, h * 0.35, d * 0.34, 0, h * 0.85, -d * 0.25, ceramic);
    addCyl(root, 0.025, 0.025, 0.14, 0, h * 0.78, 0, chrome);
  }
  return root;
}

function buildFrameWall(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.0, 0.9, 0.12];
  const frame = matPrimary(spec.color, 0.5);
  const art = makePBR({ color: spec.accent, roughness: 0.45 });

  if (spec.variant === 'dartboard') {
    const board = addCyl(root, w * 0.48, w * 0.48, d, 0, h * 0.55, 0, frame, true, 24);
    board.rotation.x = Math.PI / 2;
    const bull = addCyl(root, w * 0.34, w * 0.34, d + 0.01, 0, h * 0.55, 0.01, art, false, 20);
    bull.rotation.x = Math.PI / 2;
  } else {
    addBox(root, w, h, d, 0, h / 2 + 0.2, 0, frame, true);
    addBox(root, w * 0.84, h * 0.78, d * 0.4, 0, h / 2 + 0.2, d * 0.4, art);
  }
  return root;
}

function buildVaseDecor(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.34, 0.6, 0.34];
  const body = makeGlossy(spec.color, 0.22, 0.25);
  const top = makePBR({
    color: spec.accent,
    emissive: spec.variant === 'lantern' || spec.variant === 'candle' ? spec.accent : '#000000',
    emissiveIntensity: 0.85,
    roughness: 0.4,
  });

  addCyl(root, w * 0.28, w * 0.42, h * 0.55, 0, h * 0.275, 0, body, true);
  for (let i = -1; i <= 1; i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(w * 0.22, 10, 8), top);
    orb.position.set(i * w * 0.18, h * 0.72, 0);
    root.add(orb);
  }
  return root;
}

function buildChairErgo(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const fabric = matPrimary(spec.color, 0.65);
  const trim = makePBR({ color: spec.accent, roughness: 0.45, metalness: 0.25 });
  addCyl(root, 0.05, 0.05, 0.34, 0, 0.22, 0, trim);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = addBox(root, 0.045, 0.035, 0.3, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15, trim);
    arm.rotation.y = a;
  }
  addBox(root, 0.58, 0.1, 0.56, 0, 0.46, 0, fabric, true);
  addBox(root, 0.54, 0.78, 0.1, 0, 0.9, -0.24, fabric, true);
  addBox(root, 0.24, 0.14, 0.09, 0, 1.24, -0.18, trim);
  return root;
}

function buildDeskUnit(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.6, 0.78, 0.8];
  const topMat = matPrimary(spec.color, 0.45);
  const legMat = makeGlossy(spec.accent, 0.28, 0.65);

  addBox(root, w, 0.06, d, 0, h - 0.03, 0, topMat, true);
  if (spec.variant === 'l_desk') {
    addBox(root, w * 0.42, 0.06, d * 0.95, w * 0.29, h - 0.03, d * 0.38, topMat, true);
  }
  [
    [-w * 0.44, -d * 0.4],
    [w * 0.44, -d * 0.4],
    [-w * 0.44, d * 0.4],
    [w * 0.44, d * 0.4],
  ].forEach(([lx, lz]) => {
    addBox(root, 0.055, h - 0.06, 0.055, lx, (h - 0.06) / 2, lz, legMat);
  });
  return root;
}

function buildTechScreen(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.7, 0.45, 0.25];
  const shell = makeGlossy(spec.color, 0.2, 0.7);
  const glow = makePBR({ color: spec.accent, emissive: spec.accent, emissiveIntensity: 0.75, roughness: 0.15 });

  if (spec.variant === 'laptop') {
    addBox(root, w, 0.025, d * 0.78, 0, 0.015, 0.04, shell, true);
    const lid = addBox(root, w, h * 0.86, 0.02, 0, h * 0.45, -d * 0.34, shell, true);
    lid.rotation.x = -0.18;
    const scr = addBox(root, w * 0.9, h * 0.74, 0.024, 0, h * 0.45, -d * 0.335, glow);
    scr.rotation.x = -0.18;
  } else {
    addBox(root, w * 0.38, 0.03, d * 0.72, 0, 0.015, 0, shell);
    addBox(root, 0.06, h * 0.45, 0.05, 0, h * 0.24, -0.04, shell);
    addBox(root, w, h * 0.68, 0.04, 0, h * 0.56, 0, shell, true);
    addBox(root, w * 0.92, h * 0.58, 0.045, 0, h * 0.56, 0.01, glow);
  }
  return root;
}

function buildTechConsole(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.42, 0.36, 0.36];
  const shell = matPrimary(spec.color, 0.35, 0.45);
  const glow = makePBR({ color: spec.accent, emissive: spec.accent, emissiveIntensity: 0.8, roughness: 0.2 });

  if (spec.variant === 'drone') {
    addBox(root, w * 0.32, h * 0.4, d * 0.42, 0, h * 0.5, 0, shell, true);
    const rotorGroup = new THREE.Group();
    rotorGroup.position.y = h * 0.72;
    [
      [-w * 0.38, -d * 0.38],
      [w * 0.38, -d * 0.38],
      [-w * 0.38, d * 0.38],
      [w * 0.38, d * 0.38],
    ].forEach(([rx, rz]) => {
      addBox(root, 0.03, 0.025, d * 0.5, rx * 0.5, h * 0.5, rz * 0.5, shell);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 0.015, 0.04), glow);
      blade.position.set(rx, 0, rz);
      rotorGroup.add(blade);
    });
    root.add(rotorGroup);
    if (spec.spin) attachRig(root, { spinMeshes: [{ mesh: rotorGroup, speed: 2.5, axis: 'y' }] });
  } else {
    addBox(root, w, h, d, 0, h / 2, 0, shell, true);
    addBox(root, w * 0.76, h * 0.22, 0.03, 0, h * 0.65, d * 0.5, glow);
    if (spec.variant === 'router') {
      [-w * 0.35, -w * 0.12, w * 0.12, w * 0.35].forEach((ax) => {
        addCyl(root, 0.012, 0.015, h * 0.9, ax, h * 1.1, -d * 0.3, shell);
      });
    }
  }
  return root;
}

function buildAudioGear(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.4, 0.46, 0.34];
  const shell = matPrimary(spec.color, 0.36, 0.35);
  const driver = makeGlossy(spec.accent, 0.2, 0.5);

  addBox(root, w, h, d, 0, h / 2, 0, shell, true);
  if (spec.variant === 'dj') {
    [-w * 0.25, w * 0.25].forEach((px) => {
      const platter = addCyl(root, w * 0.18, w * 0.18, 0.03, px, h + 0.015, 0, driver);
      void platter;
    });
  } else {
    const woofer = addCyl(root, w * 0.32, w * 0.32, 0.04, 0, h * 0.38, d * 0.5, driver);
    woofer.rotation.x = Math.PI / 2;
    const tweeter = addCyl(root, w * 0.16, w * 0.16, 0.04, 0, h * 0.75, d * 0.5, driver);
    tweeter.rotation.x = Math.PI / 2;
  }
  return root;
}

function buildTripodRig(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.68, 1.5, 0.68];
  const standMat = makeGlossy('#1e293b', 0.28, 0.7);
  const headMat = matPrimary(spec.color, 0.32, 0.45);
  const accentMat = makePBR({ color: spec.accent, emissive: spec.variant === 'ring_light' ? '#ffffff' : '#000000', emissiveIntensity: 0.7, roughness: 0.25 });

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = addCyl(root, 0.018, 0.014, h * 0.72, Math.cos(a) * w * 0.22, h * 0.32, Math.sin(a) * w * 0.22, standMat);
    leg.rotation.set(Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
  }
  addCyl(root, 0.032, 0.032, h * 0.45, 0, h * 0.62, 0, standMat);

  if (spec.variant === 'ring_light') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.34, 0.035, 10, 26), accentMat);
    ring.position.y = h * 0.88;
    root.add(ring);
  } else if (spec.variant === 'telescope') {
    const tube = addCyl(root, 0.08, 0.06, h * 0.55, 0, h * 0.86, 0.06, headMat, true);
    tube.rotation.x = Math.PI / 3;
  } else {
    addBox(root, w * 0.38, 0.22, 0.18, 0, h * 0.88, 0, headMat, true);
    addCyl(root, 0.06, 0.06, 0.14, 0, h * 0.88, 0.12, accentMat);
    root.children[root.children.length - 1].rotation.x = Math.PI / 2;
  }
  return root;
}

function buildBoardWall(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.8, 1.38, 0.42];
  const board = matPrimary(spec.color, 0.72);
  const frame = matPrimary(spec.accent, 0.55);

  [-w * 0.44, w * 0.44].forEach((lx) => {
    addBox(root, 0.06, h * 0.92, d * 0.8, lx, (h * 0.92) / 2, 0, frame);
  });
  addBox(root, w, h * 0.62, 0.07, 0, h * 0.66, 0, frame);
  addBox(root, w * 0.92, h * 0.54, 0.08, 0, h * 0.66, 0.01, board, true);
  return root;
}

function buildScienceRig(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.46, 0.68, 0.46];
  const baseMat = makeGlossy('#1e293b', 0.26, 0.65);
  const primary = matPrimary(spec.color, 0.35, 0.2);
  const accent = matPrimary(spec.accent, 0.38, 0.25);

  addCyl(root, w * 0.36, w * 0.42, 0.05, 0, 0.025, 0, baseMat);
  if (spec.variant === 'globe' || spec.variant === 'atom') {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(w * 0.36, 18, 14), primary);
    orb.position.y = h * 0.55;
    orb.userData.isPrimaryTint = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.44, 0.02, 8, 28), accent);
    ring.position.y = h * 0.55;
    ring.rotation.set(0.45, 0, 0.35);
    root.add(orb, ring);
    if (spec.spin) attachRig(root, { spinMeshes: [{ mesh: orb, speed: 0.65, axis: 'y' }] });
  } else {
    addBox(root, 0.08, h * 0.72, 0.08, 0, h * 0.38, -0.08, primary, true);
    addCyl(root, 0.05, 0.05, h * 0.45, 0, h * 0.55, 0.04, accent);
  }
  return root;
}

function buildBookItem(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.4, 0.42, 0.3];
  const p = matPrimary(spec.color, 0.68);
  const a = matPrimary(spec.accent, 0.62);

  addBox(root, w, h * 0.38, d, 0, h * 0.2, 0, p, true);
  addBox(root, w * 0.88, h * 0.34, d * 0.88, 0, h * 0.56, 0, a);
  addBox(root, w * 0.76, h * 0.26, d * 0.78, 0, h * 0.84, 0, makePBR({ color: '#facc15', roughness: 0.6 }));
  return root;
}

function buildTrophyBadge(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.36, 0.6, 0.36];
  const gold = makeGlossy(spec.color, 0.16, 0.85);
  const base = matPrimary(spec.accent, 0.45);
  addBox(root, w * 0.72, h * 0.24, w * 0.72, 0, h * 0.12, 0, base);
  addCyl(root, w * 0.42, w * 0.16, h * 0.48, 0, h * 0.62, 0, gold, true);
  addCyl(root, w * 0.1, w * 0.18, h * 0.22, 0, h * 0.34, 0, gold, true);
  return root;
}

function buildInstrumentString(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.44, 1.1, 0.16];
  const wood = makeGlossy(spec.color, 0.26, 0.15);
  const neck = matPrimary(spec.accent, 0.5);

  addCyl(root, 0.03, 0.24, 0.04, 0, 0.02, 0, makePBR({ color: '#1e293b', roughness: 0.5 }));
  const lower = new THREE.Mesh(new THREE.SphereGeometry(w * 0.48, 16, 12), wood);
  lower.scale.set(1, 1.15, (d / w) * 1.1);
  lower.position.y = h * 0.34;
  lower.userData.isPrimaryTint = true;
  root.add(lower);
  addBox(root, 0.075, h * 0.55, 0.045, 0, h * 0.74, 0, neck);
  return root;
}

function buildInstrumentKeys(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.4, 1.0, 0.9];
  const body = makeGlossy(spec.color, 0.2, 0.22);
  const keys = matPrimary(spec.accent, 0.3);

  if (spec.variant === 'drums') {
    const kick = addCyl(root, 0.36, 0.36, 0.42, 0, 0.38, 0, body, true, 18);
    kick.rotation.x = Math.PI / 2;
    [-0.48, 0.48].forEach((sx) => {
      addCyl(root, 0.22, 0.22, 0.32, sx, 0.52, 0.12, body);
      addCyl(root, 0.26, 0.26, 0.02, sx * 1.1, h * 0.88, -0.1, makeGlossy('#facc15', 0.18, 0.88));
    });
  } else {
    addBox(root, w, h * 0.55, d * 0.75, 0, h * 0.62, -d * 0.08, body, true);
    addBox(root, w * 0.92, 0.08, 0.28, 0, h * 0.48, d * 0.32, keys);
    [-w * 0.42, w * 0.42].forEach((lx) => {
      addBox(root, 0.08, h * 0.44, 0.08, lx, h * 0.22, d * 0.3, body);
      addBox(root, 0.08, h * 0.44, 0.08, lx, h * 0.22, -d * 0.3, body);
    });
  }
  return root;
}

function buildInstrumentBrass(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const gold = makeGlossy(spec.color, 0.16, 0.88);
  addCyl(root, 0.04, 0.04, 0.48, 0, 0.42, 0, gold, true);
  const bell = addCyl(root, 0.14, 0.04, 0.24, 0.08, 0.28, 0, gold, true);
  bell.rotation.z = -0.5;
  return root;
}

function buildKioskMachine(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.95, 1.92, 0.8];
  const shell = matPrimary(spec.color, 0.36, 0.35);
  const front = makeGlass(spec.accent, 0.55);

  addBox(root, w, h, d, 0, h / 2, 0, shell, true);
  addBox(root, w * 0.78, h * 0.54, 0.04, 0, h * 0.62, d * 0.5, front);
  addBox(root, w * 0.72, h * 0.16, 0.05, 0, h * 0.18, d * 0.5, makePBR({ color: '#0f172a', roughness: 0.4 }));
  return root;
}

function buildCartRack(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.1, 1.2, 0.7];
  const frame = makeGlossy(spec.color, 0.28, 0.65);
  const trim = matPrimary(spec.accent, 0.58);

  [
    [-w * 0.4, -d * 0.38],
    [w * 0.4, -d * 0.38],
    [-w * 0.4, d * 0.38],
    [w * 0.4, d * 0.38],
  ].forEach(([wx, wz]) => {
    const wheel = addCyl(root, 0.08, 0.08, 0.04, wx, 0.08, wz, trim);
    wheel.rotation.z = Math.PI / 2;
  });
  addBox(root, w * 0.88, h * 0.52, d * 0.85, 0, h * 0.55, 0, frame, true);
  addBox(root, w * 0.9, 0.05, 0.05, 0, h * 0.92, -d * 0.44, trim);
  return root;
}

function buildStreetPost(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.5, 2.0, 0.4];
  const pole = makeGlossy('#475569', 0.28, 0.75);
  const sign = matPrimary(spec.color, 0.4);
  const accent = matPrimary(spec.accent, 0.45);

  addCyl(root, 0.12, 0.15, 0.08, 0, 0.04, 0, pole);
  addCyl(root, 0.045, 0.05, h * 0.88, 0, h * 0.44, 0, pole);
  if (spec.variant === 'stop') {
    const oct = addCyl(root, w * 0.44, w * 0.44, 0.04, 0, h * 0.82, 0.04, sign, true, 8);
    oct.rotation.x = Math.PI / 2;
  } else if (spec.variant === 'traffic_light') {
    addBox(root, 0.26, 0.68, 0.24, 0, h * 0.82, 0, sign, true);
    ['#ef4444', '#facc15', '#22c55e'].forEach((col, i) => {
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 8),
        makePBR({ color: col, emissive: col, emissiveIntensity: 0.9 }),
      );
      lamp.position.set(0, h * 0.96 - i * 0.18, 0.13);
      root.add(lamp);
    });
  } else {
    addBox(root, w * 0.82, 0.48, 0.14, 0, h * 0.8, 0.04, sign, true);
    addBox(root, w * 0.6, 0.24, 0.16, 0, h * 0.82, 0.05, accent);
  }
  return root;
}

function buildStreetCone(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.42, 0.78, 0.42];
  const body = matPrimary(spec.color, 0.42);
  const trim = makeGlossy(spec.accent, 0.25, 0.4);

  addBox(root, w * 0.95, 0.06, w * 0.95, 0, 0.03, 0, body, true);
  if (spec.variant === 'cone') {
    addCyl(root, 0.05, w * 0.36, h * 0.9, 0, h * 0.48, 0, body, true);
    addCyl(root, 0.14, 0.22, 0.16, 0, h * 0.45, 0, trim);
  } else {
    addCyl(root, w * 0.32, w * 0.36, h * 0.72, 0, h * 0.38, 0, body, true);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(w * 0.32, 14, 10), body);
    dome.position.y = h * 0.74;
    dome.userData.isPrimaryTint = true;
    root.add(dome);
    [-1, 1].forEach((s) => {
      const nozzle = addCyl(root, 0.06, 0.06, 0.12, s * w * 0.34, h * 0.56, 0, trim);
      nozzle.rotation.z = Math.PI / 2;
    });
  }
  return root;
}

function buildContainerCrate(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.85, 0.85, 0.85];
  const body = matPrimary(spec.color, 0.68);
  const trim = matPrimary(spec.accent, 0.45, 0.35);

  if (spec.variant === 'barrel') {
    addCyl(root, w * 0.44, w * 0.44, h, 0, h / 2, 0, body, true, 16);
    [h * 0.2, h * 0.8].forEach((hy) => {
      addCyl(root, w * 0.46, w * 0.46, 0.04, 0, hy, 0, trim, false, 16);
    });
  } else {
    addBox(root, w, h, d, 0, h / 2, 0, body, true);
    addBox(root, w * 1.03, 0.06, d * 1.03, 0, h * 0.92, 0, trim);
    addBox(root, w * 1.03, 0.06, d * 1.03, 0, h * 0.08, 0, trim);
  }
  return root;
}

function buildOutdoorFountain(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.5, 1.4, 1.5];
  const base = matPrimary(spec.color, 0.6);
  const accent = matPrimary(spec.accent, 0.35);

  if (spec.variant === 'umbrella') {
    addCyl(root, 0.25, 0.28, 0.06, 0, 0.03, 0, makePBR({ color: '#334155', roughness: 0.6 }));
    addCyl(root, 0.04, 0.04, h * 0.88, 0, h * 0.44, 0, makeGlossy('#e2e8f0', 0.2, 0.7));
    addCyl(root, 0.06, w * 0.48, h * 0.22, 0, h * 0.86, 0, base, true, 8);
  } else if (spec.variant === 'planter') {
    addBox(root, w, h * 0.68, d, 0, h * 0.34, 0, base, true);
    addBox(root, w * 0.86, 0.22, d * 0.78, 0, h * 0.72, 0, accent);
  } else {
    addCyl(root, w * 0.46, w * 0.48, 0.24, 0, 0.12, 0, base, true, 20);
    addCyl(root, w * 0.42, w * 0.42, 0.06, 0, 0.22, 0, makeGlass(spec.accent, 0.65));
    addCyl(root, 0.14, 0.18, h * 0.56, 0, h * 0.42, 0, base, true);
    addCyl(root, w * 0.24, w * 0.12, 0.14, 0, h * 0.72, 0, base);
  }
  return root;
}

function buildSportsGoal(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.8, 1.4, 0.8];
  const frame = makeGlossy(spec.color, 0.28, 0.65);
  const accent = matPrimary(spec.accent, 0.45);

  if (spec.variant === 'hoop') {
    addBox(root, 0.54, 0.12, 0.54, 0, 0.06, -d * 0.35, frame);
    addCyl(root, 0.055, 0.065, h * 0.82, 0, h * 0.44, -d * 0.35, frame);
    addBox(root, w * 0.86, h * 0.32, 0.04, 0, h * 0.84, 0, makeGlass('#f8fafc', 0.55));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 20), accent);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, h * 0.72, 0.24);
    root.add(rim);
  } else {
    [-w * 0.48, w * 0.48].forEach((px) => {
      addCyl(root, 0.04, 0.04, h, px, h / 2, 0, frame, true);
    });
    addBox(root, w, 0.07, 0.07, 0, h, 0, frame, true);
    const net = makePBR({ color: '#f8fafc', roughness: 0.7, transparent: true, opacity: 0.45 });
    net.wireframe = true;
    addBox(root, w * 0.96, h * 0.92, d * 0.6, 0, h * 0.48, -d * 0.3, net);
  }
  return root;
}

function buildSportsBall(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w] = spec.dims ?? [0.48, 0.48, 0.48];
  const r = w * 0.48;
  const primary = matPrimary(spec.color, 0.46, 0.08);
  const accent = matPrimary(spec.accent, 0.4);

  if (spec.variant === 'lifering') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 14, 28), primary);
    ring.position.y = 0.36;
    ring.userData.isPrimaryTint = true;
    root.add(ring);
  } else {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), primary);
    ball.position.y = r;
    ball.userData.isPrimaryTint = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.015, 6, 20), accent);
    band.position.y = r;
    root.add(ball, band);
  }
  return root;
}

function buildGymMachine(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.1, 1.3, 1.4];
  const frame = matPrimary(spec.color, 0.36, 0.65);
  const pad = matPrimary(spec.accent, 0.72);

  addBox(root, w * 0.85, 0.08, d * 0.92, 0, 0.04, 0, frame, true);
  if (spec.variant === 'punching') {
    addCyl(root, 0.045, 0.05, h * 0.95, -w * 0.32, h * 0.48, -d * 0.25, frame);
    addBox(root, w * 0.45, 0.06, 0.06, -w * 0.14, h * 0.92, -d * 0.25, frame);
    addCyl(root, 0.22, 0.22, h * 0.56, 0, h * 0.56, 0, pad);
  } else {
    addBox(root, w * 0.42, 0.1, d * 0.56, 0, h * 0.38, 0, pad);
    addBox(root, 0.08, h * 0.72, 0.08, 0, h * 0.48, d * 0.35, frame, true);
    addBox(root, w * 0.56, 0.06, 0.08, 0, h * 0.84, d * 0.35, pad);
  }
  return root;
}

function buildGymWeights(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h] = spec.dims ?? [0.8, 0.8, 0.48];
  const body = matPrimary(spec.color, 0.4, 0.55);
  const accent = makeGlossy(spec.accent, 0.25, 0.75);

  if (spec.variant === 'bbq') {
    [-0.22, 0.22].forEach((lx) => addCyl(root, 0.025, 0.025, h * 0.55, lx, h * 0.28, 0, accent));
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(w * 0.42, 16, 12), body);
    bowl.position.y = h * 0.65;
    bowl.userData.isPrimaryTint = true;
    root.add(bowl);
  } else {
    addBox(root, w, 0.06, 0.36, 0, 0.03, 0, body, true);
    addCyl(root, 0.04, 0.04, h * 0.75, -w * 0.38, h * 0.4, 0, body);
    addCyl(root, 0.04, 0.04, h * 0.75, w * 0.38, h * 0.4, 0, body);
    addBox(root, w * 0.9, 0.06, 0.24, 0, h * 0.76, 0, accent);
  }
  return root;
}

function buildBoardSport(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [0.5, 0.4, 1.5];
  const deck = makeGlossy(spec.color, 0.25, 0.15);
  const accent = matPrimary(spec.accent, 0.55);

  if (spec.variant === 'surf') {
    const board = new THREE.Mesh(new THREE.CapsuleGeometry(w * 0.45, h * 0.58, 8, 14), deck);
    board.scale.set(1, 1, 0.24);
    board.position.y = h * 0.52;
    board.userData.isPrimaryTint = true;
    root.add(board);
  } else {
    addBox(root, w, 0.05, d, 0, 0.12, 0, deck, true);
    [-d * 0.34, d * 0.34].forEach((tz) => {
      addCyl(root, 0.045, 0.045, w * 0.85, 0, 0.045, tz, accent);
      root.children[root.children.length - 1].rotation.z = Math.PI / 2;
    });
  }
  return root;
}

function buildCampTent(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.55, 1.25, 1.95];
  const cloth = matPrimary(spec.color, 0.82);
  const dark = matPrimary(spec.accent, 0.85);
  const tent = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.58, w * 0.58, d, 3), cloth);
  tent.rotation.x = Math.PI / 2;
  tent.scale.set(1, 1, (h * 0.85) / (w * 0.58));
  tent.position.y = h * 0.38;
  tent.userData.isPrimaryTint = true;
  root.add(tent);
  addBox(root, w * 0.42, h * 0.54, 0.05, 0, h * 0.27, d * 0.49, dark);
  return root;
}

function buildGameTable(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const [w, h, d] = spec.dims ?? [1.5, 0.84, 2.2];
  const surface = matPrimary(spec.color, 0.65);
  const frame = matPrimary(spec.accent, 0.55);

  addBox(root, w, 0.1, d, 0, h - 0.05, 0, surface, true);
  addBox(root, w * 1.04, 0.06, 0.06, 0, h, -d * 0.48, frame);
  addBox(root, w * 1.04, 0.06, 0.06, 0, h, d * 0.48, frame);
  [
    [-w * 0.42, -d * 0.42],
    [w * 0.42, -d * 0.42],
    [-w * 0.42, d * 0.42],
    [w * 0.42, d * 0.42],
  ].forEach(([lx, lz]) => addBox(root, 0.08, h - 0.1, 0.08, lx, (h - 0.1) / 2, lz, frame));
  return root;
}

function buildShapePolyhedron(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const mat = makeGlossy(spec.color, 0.16, 0.45);
  let geo: THREE.BufferGeometry;
  if (spec.variant === 'octahedron') geo = new THREE.OctahedronGeometry(0.56, 0);
  else if (spec.variant === 'dodecahedron') geo = new THREE.DodecahedronGeometry(0.54, 0);
  else if (spec.variant === 'icosahedron') geo = new THREE.IcosahedronGeometry(0.54, 0);
  else if (spec.variant === 'tetrahedron') geo = new THREE.TetrahedronGeometry(0.58, 0);
  else if (spec.variant === 'torus_knot') geo = new THREE.TorusKnotGeometry(0.36, 0.11, 72, 12);
  else if (spec.variant === 'oct_prism') geo = new THREE.CylinderGeometry(0.48, 0.48, 1.05, 8);
  else if (spec.variant === 'tri_prism') geo = new THREE.CylinderGeometry(0.54, 0.54, 1.05, 3);
  else {
    // gyro
    const g = new THREE.Group();
    [0, Math.PI / 3, -Math.PI / 3].forEach((rot, idx) => {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(0.46 - idx * 0.07, 0.035, 10, 28),
        idx === 0 ? mat : makeGlossy(spec.accent, 0.2, 0.8),
      );
      r.rotation.set(rot, idx * 0.6, 0);
      if (idx === 0) r.userData.isPrimaryTint = true;
      g.add(r);
    });
    g.position.y = 0.62;
    root.add(g);
    if (spec.spin) attachRig(root, { spinMeshes: [{ mesh: g, speed: 0.75, axis: 'y' }] });
    return root;
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.62;
  mesh.userData.isPrimaryTint = true;
  root.add(mesh);
  if (spec.spin) attachRig(root, { spinMeshes: [{ mesh, speed: 0.65, axis: 'y' }] });
  return root;
}

function buildShapeExtrude(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const mat = makeGlossy(spec.color, 0.22, 0.35);
  const shape = new THREE.Shape();

  if (spec.variant === 'plus') {
    const t = 0.18;
    const L = 0.52;
    shape.moveTo(-t, L);
    shape.lineTo(t, L);
    shape.lineTo(t, t);
    shape.lineTo(L, t);
    shape.lineTo(L, -t);
    shape.lineTo(t, -t);
    shape.lineTo(t, -L);
    shape.lineTo(-t, -L);
    shape.lineTo(-t, -t);
    shape.lineTo(-L, -t);
    shape.lineTo(-L, t);
    shape.lineTo(-t, t);
    shape.closePath();
  } else if (spec.variant === 'arrow') {
    shape.moveTo(0, 0.58);
    shape.lineTo(0.44, 0.14);
    shape.lineTo(0.18, 0.14);
    shape.lineTo(0.18, -0.52);
    shape.lineTo(-0.18, -0.52);
    shape.lineTo(-0.18, 0.14);
    shape.lineTo(-0.44, 0.14);
    shape.closePath();
  } else if (spec.variant === 'gear') {
    const teeth = 10;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.56 : 0.42;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
  } else if (spec.variant === 'bolt') {
    shape.moveTo(0.12, 0.56);
    shape.lineTo(-0.3, 0.02);
    shape.lineTo(-0.02, 0.02);
    shape.lineTo(-0.16, -0.56);
    shape.lineTo(0.32, -0.02);
    shape.lineTo(0.02, -0.02);
    shape.closePath();
  } else if (spec.variant === 'crescent') {
    shape.absarc(0, 0, 0.52, -Math.PI * 0.45, Math.PI * 0.45, false);
    shape.absarc(0.18, 0, 0.42, Math.PI * 0.42, -Math.PI * 0.42, true);
    shape.closePath();
  } else if (spec.variant === 'shield') {
    shape.moveTo(-0.44, 0.5);
    shape.lineTo(0.44, 0.5);
    shape.lineTo(0.44, -0.05);
    shape.quadraticCurveTo(0.32, -0.42, 0, -0.56);
    shape.quadraticCurveTo(-0.32, -0.42, -0.44, -0.05);
    shape.closePath();
  } else if (spec.variant === 'wedge') {
    shape.moveTo(-0.55, -0.45);
    shape.lineTo(0.55, -0.45);
    shape.lineTo(-0.55, 0.45);
    shape.closePath();
  } else {
    shape.moveTo(-0.44, -0.44);
    shape.lineTo(0.44, -0.44);
    shape.lineTo(0.44, 0.44);
    shape.lineTo(-0.44, 0.44);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.62;
  mesh.userData.isPrimaryTint = true;
  root.add(mesh);
  if (spec.spin) attachRig(root, { spinMeshes: [{ mesh, speed: 0.65, axis: 'y' }] });
  return root;
}

function buildShapeLathe(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const mat = makeGlossy(spec.color, 0.2, 0.35);
  let mesh: THREE.Object3D;

  if (spec.variant === 'hemisphere') {
    mesh = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mat);
    mesh.position.y = 0.02;
  } else if (spec.variant === 'ring') {
    mesh = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.12, 16, 36), mat);
    mesh.position.y = 0.6;
  } else if (spec.variant === 'hourglass') {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.52, 18), mat);
    top.rotation.x = Math.PI;
    top.position.y = 0.82;
    top.userData.isPrimaryTint = true;
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.52, 18), mat);
    bot.position.y = 0.3;
    bot.userData.isPrimaryTint = true;
    g.add(top, bot);
    mesh = g;
  } else if (spec.variant === 'elbow') {
    mesh = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.16, 16, 24, Math.PI / 2), mat);
    mesh.position.y = 0.25;
  } else if (spec.variant === 'chain') {
    const g = new THREE.Group();
    const l1 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 12, 24), mat);
    l1.position.y = 0.38;
    l1.userData.isPrimaryTint = true;
    const l2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 12, 24), makeGlossy(spec.accent, 0.2, 0.65));
    l2.rotation.y = Math.PI / 2;
    l2.position.y = 0.74;
    g.add(l1, l2);
    mesh = g;
  } else if (spec.variant === 'frustum') {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.54, 1.0, 24), mat);
    mesh.position.y = 0.5;
  } else {
    // helix
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = (i / 32) * Math.PI * 4;
      pts.push(new THREE.Vector3(Math.cos(t) * 0.28, (i / 32) * 1.15, Math.sin(t) * 0.28));
    }
    mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.08, 10, false), mat);
  }

  mesh.userData.isPrimaryTint = true;
  root.add(mesh);
  if (spec.spin) attachRig(root, { spinMeshes: [{ mesh, speed: 0.7, axis: 'y' }] });
  return root;
}

function buildShapeArchitectural(spec: MorePropSpec): THREE.Group {
  const root = new THREE.Group();
  const mat = matPrimary(spec.color, 0.38, 0.2);
  const accent = makeGlossy(spec.accent, 0.2, 0.6);

  if (spec.variant === 'ziggurat') {
    for (let i = 0; i < 4; i++) {
      const s = 1.15 - i * 0.24;
      addBox(root, s, 0.22, s, 0, 0.11 + i * 0.22, 0, mat, true);
    }
  } else if (spec.variant === 'crystals') {
    [
      [0, 0.48, 0, 0.18, 0.96, 0, 0],
      [-0.22, 0.32, 0.1, 0.13, 0.68, 0.22, 0.24],
      [0.24, 0.28, -0.08, 0.12, 0.58, -0.18, -0.22],
    ].forEach(([cx, cy, cz, cr, ch, rx, rz], idx) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 6), idx === 0 ? mat : accent);
      c.position.set(cx, cy, cz);
      c.rotation.set(rx, 0, rz);
      c.userData.isPrimaryTint = idx === 0;
      root.add(c);
    });
  } else if (spec.variant === 'crown') {
    const g = new THREE.Group();
    g.position.y = 0.45;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.38, 0.24, 18), mat);
    band.userData.isPrimaryTint = true;
    g.add(band);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), mat);
      tip.position.set(Math.cos(a) * 0.38, 0.22, Math.sin(a) * 0.38);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), accent);
      gem.position.set(Math.cos(a) * 0.38, 0.36, Math.sin(a) * 0.38);
      g.add(tip, gem);
    }
    root.add(g);
    if (spec.spin) attachRig(root, { spinMeshes: [{ mesh: g, speed: 0.65, axis: 'y' }] });
  } else {
    addBox(root, 0.72, 0.14, 0.72, 0, 0.07, 0, mat, true);
    addCyl(root, 0.22, 0.26, 0.98, 0, 0.62, 0, mat, true, 16);
    addBox(root, 0.64, 0.12, 0.64, 0, 1.16, 0, accent);
  }
  return root;
}

export function buildMoreProp(spec: MorePropSpec): THREE.Group {
  let group: THREE.Group;
  switch (spec.archetype) {
    case 'kitchen_counter':
      group = buildKitchenCounter(spec);
      break;
    case 'stool':
      group = buildStool(spec);
      break;
    case 'appliance_box':
      group = buildApplianceBox(spec);
      break;
    case 'appliance_cylinder':
      group = buildApplianceCylinder(spec);
      break;
    case 'appliance_tall':
      group = buildApplianceTall(spec);
      break;
    case 'cookware':
      group = buildCookware(spec);
      break;
    case 'dish_cup':
      group = buildDishCup(spec);
      break;
    case 'food_platter':
      group = buildFoodPlatter(spec);
      break;
    case 'cake_tier':
      group = buildCakeTier(spec);
      break;
    case 'storage_rack':
      group = buildStorageRack(spec);
      break;
    case 'bed_frame':
      group = buildBedFrame(spec);
      break;
    case 'cabinet_drawer':
      group = buildCabinetDrawer(spec);
      break;
    case 'mirror_stand':
      group = buildMirrorStand(spec);
      break;
    case 'lamp_hanging':
      group = buildLampHanging(spec);
      break;
    case 'lamp_wall':
      group = buildLampWall(spec);
      break;
    case 'fireplace':
      group = buildFireplace(spec);
      break;
    case 'cushion_soft':
      group = buildCushionSoft(spec);
      break;
    case 'coat_stand':
      group = buildCoatStand(spec);
      break;
    case 'bathroom_fixture':
      group = buildBathroomFixture(spec);
      break;
    case 'frame_wall':
      group = buildFrameWall(spec);
      break;
    case 'vase_decor':
      group = buildVaseDecor(spec);
      break;
    case 'chair_ergo':
      group = buildChairErgo(spec);
      break;
    case 'desk_unit':
      group = buildDeskUnit(spec);
      break;
    case 'tech_screen':
      group = buildTechScreen(spec);
      break;
    case 'tech_console':
      group = buildTechConsole(spec);
      break;
    case 'audio_gear':
      group = buildAudioGear(spec);
      break;
    case 'tripod_rig':
      group = buildTripodRig(spec);
      break;
    case 'board_wall':
      group = buildBoardWall(spec);
      break;
    case 'science_rig':
      group = buildScienceRig(spec);
      break;
    case 'book_item':
      group = buildBookItem(spec);
      break;
    case 'trophy_badge':
      group = buildTrophyBadge(spec);
      break;
    case 'instrument_string':
      group = buildInstrumentString(spec);
      break;
    case 'instrument_keys':
      group = buildInstrumentKeys(spec);
      break;
    case 'instrument_brass':
      group = buildInstrumentBrass(spec);
      break;
    case 'kiosk_machine':
      group = buildKioskMachine(spec);
      break;
    case 'cart_rack':
      group = buildCartRack(spec);
      break;
    case 'street_post':
      group = buildStreetPost(spec);
      break;
    case 'street_cone':
      group = buildStreetCone(spec);
      break;
    case 'container_crate':
      group = buildContainerCrate(spec);
      break;
    case 'outdoor_fountain':
      group = buildOutdoorFountain(spec);
      break;
    case 'sports_goal':
      group = buildSportsGoal(spec);
      break;
    case 'sports_ball':
      group = buildSportsBall(spec);
      break;
    case 'gym_machine':
      group = buildGymMachine(spec);
      break;
    case 'gym_weights':
      group = buildGymWeights(spec);
      break;
    case 'board_sport':
      group = buildBoardSport(spec);
      break;
    case 'camp_tent':
      group = buildCampTent(spec);
      break;
    case 'game_table':
      group = buildGameTable(spec);
      break;
    case 'shape_polyhedron':
      group = buildShapePolyhedron(spec);
      break;
    case 'shape_extrude':
      group = buildShapeExtrude(spec);
      break;
    case 'shape_lathe':
      group = buildShapeLathe(spec);
      break;
    case 'shape_architectural':
      group = buildShapeArchitectural(spec);
      break;
  }
  enableShadows(group, true, true);
  return group;
}

export const EXTRA_PROP_BUILDERS: Record<string, () => THREE.Group> = Object.fromEntries(
  EXTRA_PROP_SPECS.map((spec) => [spec.id, () => buildMoreProp(spec)]),
);
