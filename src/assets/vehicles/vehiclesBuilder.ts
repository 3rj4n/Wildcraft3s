import * as THREE from 'three';
import { makeGlass, makeGlossy, makePBR } from '../../engine/materials';
import { attachRig, RigHandles } from '../rigHelpers';

function makeWheel(radius = 0.28, width = 0.16): THREE.Group {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 18),
    makePBR({ color: '#18181b', roughness: 0.85 }),
  );
  tire.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.54, radius * 0.54, width + 0.02, 14),
    makeGlossy('#cbd5e1', 0.2, 0.85),
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(tire, hub);
  return wheel;
}

export function createCar(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const bodyMat = makeGlossy('#ef4444', 0.25, 0.15);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 2.5), bodyMat);
  chassis.position.y = 0.52;
  chassis.userData.isPrimaryTint = true;
  root.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.45, 1.3), bodyMat);
  cabin.position.set(0, 0.96, -0.1);
  cabin.userData.isPrimaryTint = true;
  root.add(cabin);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.34, 1.34),
    makeGlass('#bae6fd', 0.6),
  );
  windshield.position.set(0, 0.96, -0.1);
  root.add(windshield);

  [-0.44, 0.44].forEach((x) => {
    const headlight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12),
      makePBR({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 0.8 }),
    );
    headlight.rotation.x = Math.PI / 2;
    headlight.position.set(x, 0.56, 1.26);
    root.add(headlight);
  });

  [
    [-0.68, 0.8],
    [0.68, 0.8],
    [-0.68, -0.8],
    [0.68, -0.8],
  ].forEach(([wx, wz]) => {
    const w = makeWheel(0.28, 0.16);
    w.position.set(wx, 0.28, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  attachRig(root, rig);
  return root;
}

export function createTruck(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const cabMat = makeGlossy('#2563eb', 0.28, 0.18);
  const bedMat = makePBR({ color: '#e2e8f0', roughness: 0.55, metalness: 0.2 });

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.28, 3.2),
    makePBR({ color: '#1e293b', roughness: 0.7 }),
  );
  frame.position.y = 0.48;
  root.add(frame);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.98, 1.2), cabMat);
  cab.position.set(0, 1.05, 0.88);
  cab.userData.isPrimaryTint = true;
  root.add(cab);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.42, 0.08),
    makeGlass('#bae6fd', 0.6),
  );
  glass.position.set(0, 1.22, 1.49);
  root.add(glass);

  const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.65, 1.75), bedMat);
  cargo.position.set(0, 0.92, -0.68);
  root.add(cargo);

  [
    [-0.76, 1.0],
    [0.76, 1.0],
    [-0.76, -1.0],
    [0.76, -1.0],
  ].forEach(([wx, wz]) => {
    const w = makeWheel(0.34, 0.2);
    w.position.set(wx, 0.34, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  attachRig(root, rig);
  return root;
}

export function createBicycle(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = { wheels: [] };
  const frameMat = makeGlossy('#10b981', 0.22, 0.45);
  const metalMat = makeGlossy('#cbd5e1', 0.2, 0.8);

  [-0.55, 0.55].forEach((wz) => {
    const w = new THREE.Group();
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.04, 10, 22),
      makePBR({ color: '#18181b', roughness: 0.8 }),
    );
    rim.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), metalMat);
    hub.rotation.z = Math.PI / 2;
    w.add(rim, hub);
    w.position.set(0, 0.36, wz);
    root.add(w);
    rig.wheels?.push(w);
  });

  const bar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), frameMat);
  bar1.rotation.x = Math.PI / 2 - 0.18;
  bar1.position.set(0, 0.66, 0.02);
  bar1.userData.isPrimaryTint = true;

  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.55, 8), frameMat);
  seatPost.position.set(0, 0.64, -0.18);
  seatPost.rotation.x = -0.22;

  const saddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.06, 0.24),
    makePBR({ color: '#1e293b', roughness: 0.7 }),
  );
  saddle.position.set(0, 0.92, -0.24);

  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), metalMat);
  fork.position.set(0, 0.68, 0.48);
  fork.rotation.x = -0.22;

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), metalMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.0, 0.42);

  root.add(bar1, seatPost, saddle, fork, handlebar);
  attachRig(root, rig);
  return root;
}
