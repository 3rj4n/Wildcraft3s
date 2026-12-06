import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { attachRig, RigHandles } from '../rigHelpers';

function makeAlloyWheel(radius = 0.3, width = 0.18, spokes = 5): THREE.Group {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 22),
    makePBR({ color: '#18181b', roughness: 0.82 }),
  );
  tire.rotation.z = Math.PI / 2;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width + 0.015, 18),
    makeGlossy('#cbd5e1', 0.18, 0.88),
  );
  rim.rotation.z = Math.PI / 2;

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.03, 12),
    makeGlossy('#334155', 0.22, 0.75),
  );
  cap.rotation.z = Math.PI / 2;
  wheel.add(tire, rim, cap);

  const spokeMat = makeGlossy('#1e293b', 0.25, 0.75);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.025, radius * 1.18, radius * 0.12),
      spokeMat,
    );
    spoke.rotation.x = a;
    wheel.add(spoke);
  }
  return wheel;
}

function makeHeadlightBar(w: number, h: number, color = '#e0f2fe', emissive = '#7dd3fc'): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.05),
    new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 1.25,
      roughness: 0.15,
    }),
  );
}

// 1. MODERN SUPERCAR (SCULPTED AERODYNAMIC COUPE)
export function createSportsCar(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const bodyMat = makeGlossy('#ef4444', 0.16, 0.35);
  const carbonMat = makeGlossy('#0f172a', 0.3, 0.65);

  // Side silhouette sculpted via ExtrudeGeometry along X (later centered)
  const profile = new THREE.Shape();
  profile.moveTo(-1.45, 0.18);
  profile.lineTo(1.38, 0.18);
  profile.quadraticCurveTo(1.52, 0.24, 1.48, 0.42); // front splitter nose
  profile.quadraticCurveTo(1.05, 0.62, 0.52, 0.68); // sloped hood
  profile.lineTo(0.05, 1.02); // raked windshield
  profile.lineTo(-0.58, 1.02); // sleek roofline
  profile.lineTo(-1.28, 0.68); // fastback rear glass
  profile.lineTo(-1.48, 0.56);
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  bodyGeo.rotateY(-Math.PI / 2);
  bodyGeo.translate(0.69, 0.08, 0);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.userData.isPrimaryTint = true;
  root.add(body);

  // Tinted wrap-around cockpit canopy
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.14, 0.34, 1.26),
    makeGlass('#0f172a', 0.72),
  );
  glass.position.set(0, 0.88, -0.22);
  glass.rotation.x = 0.12;
  root.add(glass);

  // Carbon side skirts, rear diffuser & GT rear spoiler wing
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 2.98), carbonMat);
  splitter.position.set(0, 0.24, -0.02);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.32), carbonMat);
  spoiler.position.set(0, 0.96, -1.36);
  [-0.45, 0.45].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.14), carbonMat);
    strut.position.set(sx, 0.82, -1.34);
    root.add(strut);
  });
  root.add(splitter, spoiler);

  // Sleek LED headlights & full-width rear taillight bar
  [-0.48, 0.48].forEach((lx) => {
    const hl = makeHeadlightBar(0.32, 0.07);
    hl.position.set(lx, 0.48, 1.48);
    root.add(hl);
  });
  const tailBar = makeHeadlightBar(1.36, 0.06, '#ef4444', '#dc2626');
  tailBar.position.set(0, 0.56, -1.5);
  root.add(tailBar);

  // 4 Sport Alloy Wheels
  [
    [-0.76, 0.92],
    [0.76, 0.92],
    [-0.76, -0.92],
    [0.76, -0.92],
  ].forEach(([wx, wz]) => {
    const w = makeAlloyWheel(0.3, 0.2, 5);
    w.position.set(wx, 0.3, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  attachRig(root, rig);
  return root;
}

// 2. MODERN ELECTRIC CROSSOVER SUV
export function createEvSuv(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const bodyMat = makeGlossy('#0ea5e9', 0.2, 0.28);
  const trimMat = makeGlossy('#1e293b', 0.35, 0.5);

  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 2.95), bodyMat);
  lower.position.y = 0.58;
  lower.userData.isPrimaryTint = true;
  root.add(lower);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.52, 1.85), bodyMat);
  cabin.position.set(0, 1.08, -0.22);
  cabin.userData.isPrimaryTint = true;
  root.add(cabin);

  // Panoramic tinted glass wrap + roof rails
  const glassWrap = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.38, 1.72),
    makeGlass('#38bdf8', 0.62),
  );
  glassWrap.position.set(0, 1.08, -0.2);
  const panoRoof = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 1.48), makeGlass('#0f172a', 0.78));
  panoRoof.position.set(0, 1.35, -0.22);
  root.add(glassWrap, panoRoof);

  [-0.56, 0.56].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.55), trimMat);
    rail.position.set(rx, 1.37, -0.22);
    root.add(rail);
  });

  // Front/Rear full-width EV LED lightbars + side mirrors
  const frontBar = makeHeadlightBar(1.4, 0.07);
  frontBar.position.set(0, 0.68, 1.48);
  const rearBar = makeHeadlightBar(1.4, 0.07, '#ef4444', '#dc2626');
  rearBar.position.set(0, 0.72, -1.48);
  root.add(frontBar, rearBar);

  [-0.84, 0.84].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.14), trimMat);
    mirror.position.set(mx, 0.96, 0.48);
    root.add(mirror);
  });

  // Skid plate & wheel arch cladding
  const rocker = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 2.98), trimMat);
  rocker.position.y = 0.28;
  root.add(rocker);

  [
    [-0.8, 0.95],
    [0.8, 0.95],
    [-0.8, -0.95],
    [0.8, -0.95],
  ].forEach(([wx, wz]) => {
    const w = makeAlloyWheel(0.34, 0.2, 6);
    w.position.set(wx, 0.34, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  attachRig(root, rig);
  return root;
}

// 3. FUTURISTIC ELECTRIC CYBER PICKUP
export function createCyberTruck(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const steelMat = makeGlossy('#cbd5e1', 0.22, 0.78);
  const darkMat = makePBR({ color: '#18181b', roughness: 0.72 });

  const shape = new THREE.Shape();
  shape.moveTo(-1.72, 0.32);
  shape.lineTo(1.62, 0.32);
  shape.lineTo(1.68, 0.66);
  shape.lineTo(0.18, 1.38); // sharp apex wedge
  shape.lineTo(-1.68, 0.84); // sloped bed tonneau
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.56, bevelEnabled: false });
  geo.rotateY(-Math.PI / 2);
  geo.translate(0.78, 0.1, 0);
  const body = new THREE.Mesh(geo, steelMat);
  body.userData.isPrimaryTint = true;
  root.add(body);

  // Dark wedge cabin window band
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.28, 1.55), makeGlass('#0f172a', 0.8));
  glass.position.set(0, 1.06, 0.15);
  glass.rotation.x = 0.24;
  root.add(glass);

  // Continuous front & rear LED lightbars
  const frontBar = makeHeadlightBar(1.52, 0.06, '#f8fafc', '#bae6fd');
  frontBar.position.set(0, 0.72, 1.68);
  const rearBar = makeHeadlightBar(1.52, 0.06, '#ef4444', '#dc2626');
  rearBar.position.set(0, 0.86, -1.71);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.18, 3.46), darkMat);
  bumper.position.y = 0.38;
  root.add(frontBar, rearBar, bumper);

  [
    [-0.84, 1.08],
    [0.84, 1.08],
    [-0.84, -1.08],
    [0.84, -1.08],
  ].forEach(([wx, wz]) => {
    const w = makeAlloyWheel(0.38, 0.24, 6);
    w.position.set(wx, 0.38, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  attachRig(root, rig);
  return root;
}

// 4. MODERN SPORT MOTORCYCLE (SUPERBIKE)
export function createMotorcycle(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const fairingMat = makeGlossy('#e11d48', 0.18, 0.32);
  const darkMetal = makeGlossy('#1e293b', 0.28, 0.75);
  const goldForkMat = makeGlossy('#eab308', 0.2, 0.82);

  // Front & Rear Sport Tires
  [0.68, -0.68].forEach((wz) => {
    const w = makeAlloyWheel(0.34, 0.16, 5);
    w.position.set(0, 0.34, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  // Engine Core + Lower Belly Pan
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.56), darkMetal);
  engine.position.set(0, 0.48, 0.02);
  root.add(engine);

  // Sculpted Fuel Tank & Aerodynamic Front Cowl Fairing
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), fairingMat);
  tank.scale.set(0.85, 0.72, 1.45);
  tank.position.set(0, 0.82, 0.12);
  tank.userData.isPrimaryTint = true;

  const frontFairing = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 10), fairingMat);
  frontFairing.rotation.x = Math.PI / 2 - 0.32;
  frontFairing.scale.set(0.95, 1, 0.85);
  frontFairing.position.set(0, 0.82, 0.54);
  frontFairing.userData.isPrimaryTint = true;

  const windscreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.24, 0.04),
    makeGlass('#38bdf8', 0.65),
  );
  windscreen.position.set(0, 1.0, 0.54);
  windscreen.rotation.x = -0.65;
  root.add(tank, frontFairing, windscreen);

  // LED Headlight & Tail Section + Stepped Rider Seat
  const headlight = makeHeadlightBar(0.2, 0.08);
  headlight.position.set(0, 0.76, 0.8);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.52), makePBR({ color: '#18181b', roughness: 0.75 }));
  seat.position.set(0, 0.76, -0.32);
  seat.rotation.x = -0.14;
  const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.44), fairingMat);
  tailCowl.position.set(0, 0.82, -0.62);
  tailCowl.rotation.x = -0.25;
  tailCowl.userData.isPrimaryTint = true;
  root.add(headlight, seat, tailCowl);

  // Inverted Front Forks + Handlebars + Upswept Titanium Exhaust
  [-0.1, 0.1].forEach((fx) => {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.64, 10), goldForkMat);
    fork.position.set(fx, 0.62, 0.56);
    fork.rotation.x = -0.36;
    root.add(fork);
  });
  const handlebars = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), darkMetal);
  handlebars.rotation.z = Math.PI / 2;
  handlebars.position.set(0, 0.94, 0.4);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.68, 10), makeGlossy('#cbd5e1', 0.2, 0.85));
  exhaust.rotation.x = Math.PI / 2 - 0.3;
  exhaust.position.set(0.18, 0.44, -0.42);
  root.add(handlebars, exhaust);

  attachRig(root, rig);
  return root;
}

// 5. CRUISER CHOPPER MOTORCYCLE
export function createCruiserBike(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const paintMat = makeGlossy('#1d4ed8', 0.2, 0.35);
  const chromeMat = makeGlossy('#e2e8f0', 0.14, 0.92);

  // Fat rear tire & larger raked front wheel
  const rearWheel = makeAlloyWheel(0.33, 0.22, 6);
  rearWheel.position.set(0, 0.33, -0.74);
  const frontWheel = makeAlloyWheel(0.36, 0.14, 6);
  frontWheel.position.set(0, 0.36, 0.84);
  root.add(rearWheel, frontWheel);
  rig.wheels?.push(rearWheel, frontWheel);

  // Low frame + Chrome V-Twin Engine
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 1.35), makePBR({ color: '#18181b', roughness: 0.7 }));
  frame.position.set(0, 0.42, 0);
  const cyl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12), chromeMat);
  cyl1.position.set(0, 0.56, 0.08);
  cyl1.rotation.x = 0.35;
  const cyl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12), chromeMat);
  cyl2.position.set(0, 0.56, -0.08);
  cyl2.rotation.x = -0.35;
  root.add(frame, cyl1, cyl2);

  // Teardrop Tank & Deep Saddle + Fenders
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), paintMat);
  tank.scale.set(0.95, 0.68, 1.4);
  tank.position.set(0, 0.78, 0.18);
  tank.userData.isPrimaryTint = true;
  const saddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.48),
    makePBR({ color: '#78350f', roughness: 0.72 }),
  );
  saddle.position.set(0, 0.62, -0.3);
  const rearFender = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14, 1, false, -0.4, 1.8),
    paintMat,
  );
  rearFender.rotation.z = Math.PI / 2;
  rearFender.position.set(0, 0.35, -0.74);
  rearFender.userData.isPrimaryTint = true;
  root.add(tank, saddle, rearFender);

  // Raked Chrome Forks + Swept Handlebars + Round Chrome Lamp + Twin Pipes
  [-0.11, 0.11].forEach((fx) => {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.85, 10), chromeMat);
    fork.position.set(fx, 0.68, 0.62);
    fork.rotation.x = -0.52;
    root.add(fork);
  });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.74, 8), chromeMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.06, 0.38);
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 0.9 }),
  );
  lamp.position.set(0, 0.88, 0.68);
  const pipeL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.15, 10), chromeMat);
  pipeL.rotation.x = Math.PI / 2;
  pipeL.position.set(0.18, 0.3, -0.42);
  root.add(bar, lamp, pipeL);

  attachRig(root, rig);
  return root;
}

// 6. MODERN ELECTRIC URBAN SCOOTER
export function createScooter(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const bodyMat = makeGlossy('#14b8a6', 0.22, 0.22);
  const creamSeat = makePBR({ color: '#fef3c7', roughness: 0.72 });

  [0.54, -0.52].forEach((wz) => {
    const w = makeAlloyWheel(0.22, 0.14, 5);
    w.position.set(0, 0.22, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  // Floorboard & Rear Body Shell
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.65), makePBR({ color: '#334155', roughness: 0.8 }));
  deck.position.set(0, 0.26, 0.05);
  const rearPod = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), bodyMat);
  rearPod.scale.set(0.85, 0.85, 1.4);
  rearPod.position.set(0, 0.52, -0.42);
  rearPod.userData.isPrimaryTint = true;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.54), creamSeat);
  seat.position.set(0, 0.76, -0.34);

  // Curved Front Leg Shield + Windscreen + Halo Headlamp
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.72, 14), bodyMat);
  apron.position.set(0, 0.62, 0.42);
  apron.rotation.x = -0.18;
  apron.userData.isPrimaryTint = true;

  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.04), makeGlass('#bae6fd', 0.55));
  shield.position.set(0, 1.12, 0.38);
  shield.rotation.x = -0.2;

  const headlamp = makeHeadlightBar(0.16, 0.14, '#fef08a', '#fde047');
  headlamp.position.set(0, 0.94, 0.52);

  const handlebar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8),
    makeGlossy('#cbd5e1', 0.2, 0.85),
  );
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.98, 0.36);

  root.add(deck, rearPod, seat, apron, shield, headlamp, handlebar);
  attachRig(root, rig);
  return root;
}
