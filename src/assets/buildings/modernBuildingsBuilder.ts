import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { getHelipadTexture, getModernFacadeTexture } from '../../engine/textures';
import { attachRig } from '../rigHelpers';

function addFacadeCurtainBox(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  yCenter: number,
  glassTint: string,
  frameHex: string,
  cols: number,
  rows: number,
  claddingMat: THREE.Material,
) {
  const facadeTex = getModernFacadeTexture(glassTint, frameHex, cols, rows);
  const windowMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: facadeTex,
    roughness: 0.16,
    metalness: 0.42,
    emissive: '#fef08a',
    emissiveMap: facadeTex,
    emissiveIntensity: 0.22,
  });

  const roofCapMat = claddingMat;
  const sideMats = [windowMat, windowMat, roofCapMat, roofCapMat, windowMat, windowMat];
  const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), sideMats);
  core.position.y = yCenter;
  parent.add(core);

  // Real 3D corner structural mullions & floor slab ledges for silhouette depth
  const pillarW = Math.min(w, d) * 0.08;
  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(pillarW, h + 0.04, pillarW), claddingMat);
      col.position.set(sx * (w * 0.5 - pillarW * 0.35), yCenter, sz * (d * 0.5 - pillarW * 0.35));
      col.userData.isPrimaryTint = true;
      parent.add(col);
    });
  });

  // Architectural crown cornice ledge
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16), claddingMat);
  cornice.position.y = yCenter + h * 0.5;
  cornice.userData.isPrimaryTint = true;
  parent.add(cornice);
}

// 1. GLASS SKYSCRAPER
export function createSkyscraper(): THREE.Group {
  const root = new THREE.Group();
  const cladding = makePBR({ color: '#475569', roughness: 0.42, metalness: 0.55 });
  const darkSteel = makeGlossy('#1e293b', 0.28, 0.72);

  // Granite / Glass Street Podium Lobby
  const podium = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 3.2), cladding);
  podium.position.y = 0.45;
  podium.userData.isPrimaryTint = true;
  root.add(podium);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.9), makeGlass('#7dd3fc', 0.58));
  canopy.position.set(0, 0.72, 1.95);
  const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.68, 0.12), makeGlass('#bae6fd', 0.52));
  lobbyGlass.position.set(0, 0.34, 1.6);
  root.add(canopy, lobbyGlass);

  // Lower Tower (6 floors)
  addFacadeCurtainBox(root, 2.65, 3.8, 2.65, 2.8, '#0284c7', '#334155', 6, 8, cladding);

  // Setback Upper Tower (5 floors)
  addFacadeCurtainBox(root, 2.05, 3.1, 2.05, 6.25, '#38bdf8', '#1e293b', 5, 7, cladding);

  // Vertical exterior architectural fins on front/back
  [-0.55, 0, 0.55].forEach((ox) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.85, 2.74), darkSteel);
    fin.position.set(ox, 4.35, 0);
    root.add(fin);
  });

  // Illuminated Crown Penthouse + Twin Spires
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 1.25), darkSteel);
  crown.position.y = 8.08;
  const beaconStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.1, 1.3),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
  );
  beaconStrip.position.y = 8.32;
  root.add(crown, beaconStrip);

  [-0.22, 0.22].forEach((ox) => {
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 1.5, 8), darkSteel);
    spire.position.set(ox, 9.1, 0);
    root.add(spire);
  });

  attachRig(root, {});
  return root;
}

// 2. CORPORATE OFFICE TOWER
export function createOfficeTower(): THREE.Group {
  const root = new THREE.Group();
  const concrete = makePBR({ color: '#cbd5e1', roughness: 0.65, metalness: 0.12 });
  const steel = makeGlossy('#334155', 0.3, 0.68);

  // Base Plaza Steps + Lobby
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 3.4), concrete);
  base.position.y = 0.12;
  base.userData.isPrimaryTint = true;
  root.add(base);

  addFacadeCurtainBox(root, 3.2, 5.4, 2.5, 2.94, '#0ea5e9', '#1e293b', 8, 10, concrete);

  // External Horizontal Exoskeleton Floor Bands
  for (let i = 1; i <= 5; i++) {
    const y = 0.24 + i * 0.92;
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.1, 2.62), concrete);
    band.position.y = y;
    band.userData.isPrimaryTint = true;
    root.add(band);
  }

  // Cantilevered Entrance Porte-Cochère
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.95), steel);
  awning.position.set(0, 1.05, 1.65);
  const entranceGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.1), makeGlass('#7dd3fc', 0.5));
  entranceGlass.position.set(0, 0.62, 1.28);
  root.add(awning, entranceGlass);

  // Rooftop HVAC & Mechanical Penthouse
  const mech = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 1.1), steel);
  mech.position.set(-0.4, 5.88, 0);
  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.06, 0.8),
    makeGlossy('#1d4ed8', 0.15, 0.6),
  );
  solar.position.set(0.85, 5.82, 0);
  solar.rotation.x = 0.28;
  root.add(mech, solar);

  attachRig(root, {});
  return root;
}

// 3. MODERN APARTMENT HIGH-RISE
export function createApartmentTower(): THREE.Group {
  const root = new THREE.Group();
  const stucco = makePBR({ color: '#e2e8f0', roughness: 0.72 });
  const warmWood = makePBR({ color: '#9a5b32', roughness: 0.62 });
  const glassRail = makeGlass('#93c5fd', 0.55);

  addFacadeCurtainBox(root, 2.9, 5.6, 2.4, 2.8, '#60a5fa', '#475569', 5, 9, stucco);

  // Cantilevered Balconies with Glass Railings across front & back floors
  for (let floor = 1; floor <= 5; floor++) {
    const y = 0.9 + (floor - 1) * 0.96;
    [-0.78, 0.78].forEach((bx) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.42), stucco);
      slab.position.set(bx, y, 1.38);
      slab.userData.isPrimaryTint = true;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.26, 0.04), glassRail);
      rail.position.set(bx, y + 0.15, 1.56);
      root.add(slab, rail);
    });
  }

  // Ground Lobby Canopy with Warm Wood Soffit
  const lobbyFrame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 0.14), makeGlass('#fef08a', 0.65));
  lobbyFrame.position.set(0, 0.4, 1.22);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.7), warmWood);
  canopy.position.set(0, 0.8, 1.48);
  root.add(lobbyFrame, canopy);

  // Rooftop Pergola & Planter Terrace
  const pergola = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.3), warmWood);
  pergola.position.y = 6.08;
  [-0.85, 0.85].forEach((px) => {
    [-0.55, 0.55].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), warmWood);
      post.position.set(px, 5.84, pz);
      root.add(post);
    });
  });
  root.add(pergola);

  attachRig(root, {});
  return root;
}

// 4. MODERN SHOPPING MALL PLAZA
export function createModernMall(): THREE.Group {
  const root = new THREE.Group();
  const cladding = makePBR({ color: '#f1f5f9', roughness: 0.58 });
  const accent = makeGlossy('#0284c7', 0.3, 0.35);

  // Left & Right Retail Wings
  addFacadeCurtainBox(root, 4.8, 2.4, 2.8, 1.2, '#38bdf8', '#1e293b', 10, 4, cladding);

  // Curved Glass Atrium Skylight Roof Dome
  const skylight = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 2.6, 18, 1, false, -Math.PI / 2, Math.PI),
    makeGlass('#bae6fd', 0.55),
  );
  skylight.rotation.z = Math.PI / 2;
  skylight.rotation.y = Math.PI / 2;
  skylight.position.set(0, 2.42, 0);
  root.add(skylight);

  // Double-height Glass Entry Pavilion + Illuminated Roof Signboard
  const entry = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 0.55), makeGlass('#e0f2fe', 0.52));
  entry.position.set(0, 0.9, 1.55);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.0), accent);
  canopy.position.set(0, 1.85, 1.72);
  const signPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.44, 0.12),
    new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#f59e0b',
      emissiveIntensity: 0.75,
      roughness: 0.25,
    }),
  );
  signPanel.position.set(0, 2.24, 1.46);
  root.add(entry, canopy, signPanel);

  // Colonnade Entry Pillars
  [-1.1, 1.1].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.8, 12), cladding);
    col.position.set(px, 0.9, 2.02);
    col.userData.isPrimaryTint = true;
    root.add(col);
  });

  attachRig(root, {});
  return root;
}

// 5. CITY MEDICAL CENTER (HOSPITAL)
export function createHospital(): THREE.Group {
  const root = new THREE.Group();
  const whiteWall = makePBR({ color: '#f8fafc', roughness: 0.55 });
  const redCrossMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });

  // Main Patient Tower
  addFacadeCurtainBox(root, 3.6, 4.2, 2.4, 2.1, '#7dd3fc', '#334155', 8, 7, whiteWall);

  // Ground Emergency Wing & Ambulance Bay Canopy
  const erWing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.25, 2.2), whiteWall);
  erWing.position.set(2.45, 0.625, 0.1);
  erWing.userData.isPrimaryTint = true;
  const erCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.14, 1.2),
    makeGlossy('#0284c7', 0.3, 0.2),
  );
  erCanopy.position.set(2.45, 1.1, 1.55);
  root.add(erWing, erCanopy);

  // Glowing Red Medical Cross on Facade
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.1), redCrossMat);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.1), redCrossMat);
  crossV.position.set(0, 3.45, 1.22);
  crossH.position.set(0, 3.45, 1.22);
  root.add(crossV, crossH);

  // Rooftop Helipad Deck
  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.12, 0.14, 24),
    makePBR({ color: '#ffffff', map: getHelipadTexture(), roughness: 0.7 }),
  );
  helipad.position.set(0, 4.3, 0);
  root.add(helipad);

  attachRig(root, {});
  return root;
}

// 6. GRAND LUXURY HOTEL TOWER
export function createHotelTower(): THREE.Group {
  const root = new THREE.Group();
  const sandstone = makePBR({ color: '#e7d7c1', roughness: 0.58 });
  const goldTrim = makeGlossy('#eab308', 0.25, 0.65);

  // Wide Resort Podium
  addFacadeCurtainBox(root, 3.8, 1.25, 2.9, 0.625, '#fde68a', '#785a3a', 8, 2, sandstone);

  // Tiered Upper Guest Tower
  addFacadeCurtainBox(root, 2.9, 5.0, 2.1, 3.75, '#38bdf8', '#475569', 7, 10, sandstone);

  // Curved Glass Corner Accent Bays
  [-1.45, 1.45].forEach((cx) => {
    const bay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 4.95, 16),
      makeGlass('#7dd3fc', 0.58),
    );
    bay.position.set(cx, 3.75, 0.92);
    root.add(bay);
  });

  // Grand Lit Porte-Cochère Canopy & Crown Gold Frame
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.05), goldTrim);
  awning.position.set(0, 1.1, 1.85);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 1.6), sandstone);
  crown.position.y = 6.45;
  crown.userData.isPrimaryTint = true;
  const crownLight = new THREE.Mesh(
    new THREE.BoxGeometry(2.46, 0.1, 1.66),
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#facc15',
      emissiveIntensity: 0.95,
      roughness: 0.2,
    }),
  );
  crownLight.position.y = 6.66;
  root.add(awning, crown, crownLight);

  attachRig(root, {});
  return root;
}

// 7. MODERN GLASS VILLA
export function createModernVilla(): THREE.Group {
  const root = new THREE.Group();
  const whiteConcrete = makePBR({ color: '#f1f5f9', roughness: 0.62 });
  const cedarWood = makePBR({ color: '#a16227', roughness: 0.68 });
  const warmGlass = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    roughness: 0.12,
    metalness: 0.35,
    emissive: '#fef08a',
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.82,
  });

  // Ground Level Concrete Slab & Floor-to-Ceiling Glass Living Box
  const slab1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.8), whiteConcrete);
  slab1.position.y = 0.09;
  slab1.userData.isPrimaryTint = true;
  const glassBox1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.25, 2.2), warmGlass);
  glassBox1.position.set(-0.15, 0.8, 0);
  const woodCore = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 1.8), cedarWood);
  woodCore.position.set(1.1, 0.8, -0.1);
  root.add(slab1, glassBox1, woodCore);

  // Cantilevered Upper Floor Wing
  const slabMid = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.16, 2.6), whiteConcrete);
  slabMid.position.set(0.25, 1.5, 0.1);
  slabMid.userData.isPrimaryTint = true;
  const glassBox2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 2.0), warmGlass);
  glassBox2.position.set(0.45, 2.15, 0.15);
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 2.4), whiteConcrete);
  roofSlab.position.set(0.45, 2.8, 0.15);
  roofSlab.userData.isPrimaryTint = true;
  root.add(slabMid, glassBox2, roofSlab);

  // Terrace Glass Balustrade + Illuminated Infinity Pool Strip
  const railing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.05), makeGlass('#93c5fd', 0.55));
  railing.position.set(-1.1, 1.72, 1.22);
  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.08, 1.05),
    makeGlossy('#0ea5e9', 0.08, 0.12),
  );
  pool.position.set(-0.6, 0.06, 1.85);
  root.add(railing, pool);

  attachRig(root, {});
  return root;
}

// 8. SKYLINE OBSERVATION SPIRE
export function createObservationTower(): THREE.Group {
  const root = new THREE.Group();
  const concrete = makePBR({ color: '#e2e8f0', roughness: 0.52, metalness: 0.18 });
  const steel = makeGlossy('#334155', 0.26, 0.72);

  // Flared Tripod Base + Tapered Core Shaft
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.25, 1.1, 18), concrete);
  base.position.y = 0.55;
  base.userData.isPrimaryTint = true;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.65, 6.2, 18), concrete);
  shaft.position.y = 3.8;
  shaft.userData.isPrimaryTint = true;
  root.add(base, shaft);

  // Elevator Glass Spine Tube on front
  const glassSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 5.4, 0.24),
    makeGlass('#38bdf8', 0.6),
  );
  glassSpine.position.set(0, 3.6, 0.44);
  root.add(glassSpine);

  // 360-Degree Panoramic Observation Pod with Glowing Ring
  const podFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.85, 0.45, 24), concrete);
  podFloor.position.y = 6.2;
  podFloor.userData.isPrimaryTint = true;
  const podWindows = new THREE.Mesh(
    new THREE.CylinderGeometry(1.58, 1.52, 0.68, 24),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: getModernFacadeTexture('#38bdf8', '#1e293b', 16, 2),
      roughness: 0.14,
      metalness: 0.4,
      emissive: '#fef08a',
      emissiveMap: getModernFacadeTexture('#38bdf8', '#1e293b', 16, 2),
      emissiveIntensity: 0.35,
    }),
  );
  podWindows.position.y = 6.72;
  const podRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.62, 0.42, 24), steel);
  podRoof.position.y = 7.26;
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.045, 8, 32),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.0,
      roughness: 0.2,
    }),
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 6.38;
  root.add(podFloor, podWindows, podRoof, glowRing);

  // Broadcast Spire Antenna
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.14, 2.2, 12), steel);
  spire.position.y = 8.55;
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 8),
    new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 1.4,
    }),
  );
  beacon.position.y = 9.68;
  root.add(spire, beacon);

  attachRig(root, {});
  return root;
}
