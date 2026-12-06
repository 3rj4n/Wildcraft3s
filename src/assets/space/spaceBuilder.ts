import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { getPlanetTexture, getSaturnRingTexture } from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';

function addMoonOrbiter(
  parent: THREE.Group,
  rig: RigHandles,
  orbitRadius: number,
  moonRadius: number,
  moonColor: string,
  speed: number,
  tiltZ = 0.08,
) {
  const pivot = new THREE.Group();
  pivot.rotation.z = tiltZ;
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(moonRadius, 14, 12),
    makePBR({ color: moonColor, roughness: 0.85 }),
  );
  moon.position.x = orbitRadius;
  pivot.add(moon);
  parent.add(pivot);
  rig.orbiters?.push({ pivot, speed });
}

// 1. MINI INTERACTIVE SOLAR SYSTEM (SUN + 5 ORBITING PLANETS)
export function createSolarSystem(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [], orbiters: [] };

  // Radiant Sun Center
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.88, 28, 22),
    new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 1.35,
      roughness: 0.25,
    }),
  );
  sun.userData.isPrimaryTint = true;
  root.add(sun);
  rig.spinMeshes?.push({ mesh: sun, speed: 0.25 });

  // Soft Solar Corona Halo
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 22, 18),
    new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.24,
    }),
  );
  root.add(corona);

  const planets: {
    dist: number;
    radius: number;
    color: string;
    tex?: 'earth' | 'mars' | 'saturn';
    speed: number;
    hasRing?: boolean;
    tilt?: number;
  }[] = [
    { dist: 1.45, radius: 0.14, color: '#94a3b8', speed: 1.45, tilt: 0.05 },
    { dist: 2.05, radius: 0.2, color: '#fbbf24', speed: 1.05, tilt: -0.04 },
    { dist: 2.75, radius: 0.25, color: '#ffffff', tex: 'earth', speed: 0.78, tilt: 0.03 },
    { dist: 3.45, radius: 0.18, color: '#ffffff', tex: 'mars', speed: 0.56, tilt: -0.05 },
    { dist: 4.45, radius: 0.38, color: '#ffffff', tex: 'saturn', speed: 0.34, hasRing: true, tilt: 0.06 },
  ];

  const trackMat = new THREE.MeshBasicMaterial({
    color: '#64748b',
    transparent: true,
    opacity: 0.35,
  });

  planets.forEach((p, idx) => {
    // Thin orbital path guide ring
    const track = new THREE.Mesh(new THREE.TorusGeometry(p.dist, 0.014, 6, 64), trackMat);
    track.rotation.x = Math.PI / 2;
    track.rotation.y = p.tilt ?? 0;
    root.add(track);

    const pivot = new THREE.Group();
    pivot.rotation.y = idx * 1.25;
    pivot.rotation.z = p.tilt ?? 0;

    const planetMat = p.tex
      ? makePBR({ color: '#ffffff', map: getPlanetTexture(p.tex), roughness: 0.65 })
      : makePBR({ color: p.color, roughness: 0.7 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(p.radius, 18, 14), planetMat);
    mesh.position.x = p.dist;
    pivot.add(mesh);

    if (p.hasRing) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(p.radius * 1.35, p.radius * 2.15, 28),
        new THREE.MeshBasicMaterial({
          map: getSaturnRingTexture(),
          transparent: true,
          side: THREE.DoubleSide,
        }),
      );
      ring.rotation.x = Math.PI / 2 + 0.32;
      ring.position.x = p.dist;
      pivot.add(ring);
    }

    root.add(pivot);
    rig.orbiters?.push({ pivot, speed: p.speed });
  });

  attachRig(root, rig);
  return root;
}

// 2. PLANET EARTH & MOON
export function createPlanetEarth(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [], orbiters: [] };

  const earthGroup = new THREE.Group();
  earthGroup.rotation.z = THREE.MathUtils.degToRad(23.5);

  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 32, 24),
    makePBR({ color: '#ffffff', map: getPlanetTexture('earth'), roughness: 0.62, metalness: 0.05 }),
  );
  globe.userData.isPrimaryTint = true;
  earthGroup.add(globe);
  rig.spinMeshes?.push({ mesh: globe, speed: 0.35 });

  // Atmospheric glow halo
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.16, 28, 20),
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.18,
    }),
  );
  earthGroup.add(atmo);
  root.add(earthGroup);

  addMoonOrbiter(root, rig, 1.95, 0.24, '#cbd5e1', 0.65, 0.12);
  attachRig(root, rig);
  return root;
}

// 3. RINGED SATURN
export function createPlanetSaturn(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [], orbiters: [] };

  const saturnTilt = new THREE.Group();
  saturnTilt.rotation.z = THREE.MathUtils.degToRad(26.7);

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 32, 24),
    makePBR({ color: '#ffffff', map: getPlanetTexture('saturn'), roughness: 0.68 }),
  );
  planet.scale.set(1.04, 0.92, 1.04);
  planet.userData.isPrimaryTint = true;
  saturnTilt.add(planet);
  rig.spinMeshes?.push({ mesh: planet, speed: 0.42 });

  const rings = new THREE.Mesh(
    new THREE.RingGeometry(1.32, 2.35, 48),
    new THREE.MeshBasicMaterial({
      map: getSaturnRingTexture(),
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  rings.rotation.x = Math.PI / 2;
  saturnTilt.add(rings);
  root.add(saturnTilt);

  addMoonOrbiter(root, rig, 2.75, 0.2, '#fde68a', 0.45, 0.28);
  attachRig(root, rig);
  return root;
}

// 4. RED PLANET MARS
export function createPlanetMars(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [], orbiters: [] };

  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 28, 22),
    makePBR({ color: '#ffffff', map: getPlanetTexture('mars'), roughness: 0.82 }),
  );
  globe.rotation.z = 0.42;
  globe.userData.isPrimaryTint = true;
  root.add(globe);
  rig.spinMeshes?.push({ mesh: globe, speed: 0.34 });

  const haze = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 24, 18),
    new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.12 }),
  );
  root.add(haze);

  addMoonOrbiter(root, rig, 1.65, 0.14, '#78716c', 0.85, -0.15);
  attachRig(root, rig);
  return root;
}

// 5. GAS GIANT JUPITER
export function createPlanetJupiter(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [], orbiters: [] };

  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 32, 24),
    makePBR({ color: '#ffffff', map: getPlanetTexture('jupiter'), roughness: 0.6 }),
  );
  globe.scale.set(1.03, 0.94, 1.03);
  globe.userData.isPrimaryTint = true;
  root.add(globe);
  rig.spinMeshes?.push({ mesh: globe, speed: 0.58 });

  addMoonOrbiter(root, rig, 2.1, 0.15, '#fef08a', 0.82, 0.05);
  addMoonOrbiter(root, rig, 2.75, 0.19, '#e2e8f0', 0.52, -0.08);
  attachRig(root, rig);
  return root;
}

// 6. ICE GIANT NEPTUNE
export function createPlanetNeptune(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [], orbiters: [] };

  const tilt = new THREE.Group();
  tilt.rotation.z = 0.48;

  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, 30, 22),
    makePBR({ color: '#ffffff', map: getPlanetTexture('neptune'), roughness: 0.52 }),
  );
  globe.userData.isPrimaryTint = true;
  tilt.add(globe);
  rig.spinMeshes?.push({ mesh: globe, speed: 0.4 });

  const faintRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.02, 8, 48),
    new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.35 }),
  );
  faintRing.rotation.x = Math.PI / 2;
  tilt.add(faintRing);
  root.add(tilt);

  addMoonOrbiter(root, rig, 2.15, 0.18, '#bae6fd', 0.58, 0.25);
  attachRig(root, rig);
  return root;
}

// 7. SPIRAL NEBULA GALAXY
export function createSpiralGalaxy(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [] };

  const disc = new THREE.Group();
  disc.rotation.x = 0.42;

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 20, 16),
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#f59e0b',
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
  );
  core.scale.set(1.2, 0.68, 1.2);
  core.userData.isPrimaryTint = true;
  disc.add(core);

  const armColors = ['#818cf8', '#c084fc', '#38bdf8', '#f472b6'];
  for (let arm = 0; arm < 2; arm++) {
    const baseAngle = arm * Math.PI;
    for (let i = 1; i <= 18; i++) {
      const t = i / 18;
      const angle = baseAngle + t * Math.PI * 2.1;
      const radius = 0.45 + t * 2.4;
      const puffSize = 0.22 * (1 - t * 0.45);
      const col = armColors[i % armColors.length];
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(puffSize, 1),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.95,
          transparent: true,
          opacity: 0.85,
        }),
      );
      node.position.set(
        Math.cos(angle) * radius,
        ((i % 3) - 1) * 0.08,
        Math.sin(angle) * radius,
      );
      disc.add(node);
    }
  }

  root.add(disc);
  rig.spinMeshes?.push({ mesh: disc, speed: 0.28 });
  attachRig(root, rig);
  return root;
}

// 8. COSMIC BLACK HOLE & ACCRETION DISK
export function createBlackHole(): THREE.Group {
  const root = new THREE.Group();
  root.userData.skipGroundSnap = true;
  const rig: RigHandles = { spinMeshes: [] };

  const bhGroup = new THREE.Group();
  bhGroup.rotation.x = 0.28;
  bhGroup.rotation.z = -0.18;

  // Pitch-black Event Horizon Singularity
  const singularity = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 28, 22),
    new THREE.MeshBasicMaterial({ color: '#020617' }),
  );
  bhGroup.add(singularity);

  // Inner White-Hot Photon Ring
  const photonRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.045, 12, 48),
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#f97316',
      emissiveIntensity: 1.5,
    }),
  );
  bhGroup.add(photonRing);

  // Swirling Glowing Accretion Disc
  const accretion = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 2.45, 48),
    new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#ea580c',
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    }),
  );
  accretion.rotation.x = Math.PI / 2;
  accretion.userData.isPrimaryTint = true;
  bhGroup.add(accretion);

  const outerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.06, 10, 48),
    new THREE.MeshStandardMaterial({
      color: '#a855f7',
      emissive: '#7e22ce',
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.65,
    }),
  );
  outerHalo.rotation.x = Math.PI / 2;
  bhGroup.add(outerHalo);

  // Polar Relativistic Plasma Jets
  [-1, 1].forEach((dir) => {
    const jet = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 1.65, 12),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 1.1,
        transparent: true,
        opacity: 0.52,
      }),
    );
    jet.position.y = dir * 1.45;
    if (dir < 0) jet.rotation.x = Math.PI;
    bhGroup.add(jet);
  });

  root.add(bhGroup);
  rig.spinMeshes?.push({ mesh: bhGroup, speed: 0.45 });
  attachRig(root, rig);
  return root;
}

// 9. INTERPLANETARY SPACE ROCKET
export function createSpaceRocket(): THREE.Group {
  const root = new THREE.Group();
  const hullGroup = new THREE.Group();
  const rig: RigHandles = { flameMeshes: [], body: hullGroup };
  const hullMat = makeGlossy('#f8fafc', 0.24, 0.25);
  const accentMat = makeGlossy('#ef4444', 0.24, 0.3);
  const metalMat = makeGlossy('#334155', 0.28, 0.78);

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 2.0, 20), hullMat);
  fuselage.position.y = 1.45;
  fuselage.userData.isPrimaryTint = true;

  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.85, 20), accentMat);
  noseCone.position.y = 2.86;

  // Cockpit Glass Portholes
  const portholeFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 14), metalMat);
  portholeFrame.rotation.x = Math.PI / 2;
  portholeFrame.position.set(0, 1.82, 0.36);
  const portholeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 10),
    makeGlass('#38bdf8', 0.7),
  );
  portholeGlass.position.set(0, 1.82, 0.37);

  // 4 Swept Tail Fins
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.45), accentMat);
    fin.position.set(Math.sin(a) * 0.48, 0.66, Math.cos(a) * 0.48);
    fin.rotation.y = a;
    hullGroup.add(fin);
  }

  // Thruster Bell & Animated Exhaust Plume
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.32, 16), metalMat);
  nozzle.position.y = 0.34;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.72, 12),
    new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f97316',
      emissiveIntensity: 1.45,
      transparent: true,
      opacity: 0.9,
    }),
  );
  flame.rotation.x = Math.PI;
  flame.position.y = 0.0;

  hullGroup.add(fuselage, noseCone, portholeFrame, portholeGlass, nozzle, flame);
  root.add(hullGroup);
  rig.flameMeshes?.push(flame);
  attachRig(root, rig);
  return root;
}
