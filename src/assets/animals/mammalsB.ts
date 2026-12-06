import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { getCowTexture, getDeerSpotsTexture } from '../../engine/textures';
import {
  attachRig,
  createAnatomicalLimb,
  createCurvedHorn,
  createCurvedTail,
  createEyePair,
  createSculptedEar,
  createSculptedTorso,
  RigHandles,
} from '../rigHelpers';

export function createRabbit(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const fur = '#ece7df';
  const pink = '#f2a2b3';

  const body = new THREE.Group();
  body.position.set(0, 0.36, 0);
  body.add(createSculptedTorso(0.24, 0.26, 0.34, fur));

  const head = new THREE.Group();
  head.position.set(0, 0.22, 0.22);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 18, 16),
    makePBR({ color: fur, roughness: 0.8 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 10, 8),
    makePBR({ color: pink, roughness: 0.5 }),
  );
  nose.position.set(0, -0.02, 0.19);
  head.add(nose);
  head.add(createEyePair(0.085, 0.04, 0.16, 0.036, 0x3b1f1a));

  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.26, 6, 10),
      makePBR({ color: fur, roughness: 0.82 }),
    );
    outer.scale.set(0.95, 1, 0.55);
    outer.position.y = 0.16;
    outer.userData.isPrimaryTint = true;
    const inner = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.18, 4, 8),
      makePBR({ color: pink, roughness: 0.75 }),
    );
    inner.scale.set(0.9, 1, 0.35);
    inner.position.set(0, 0.16, 0.02);
    ear.add(outer, inner);
    ear.position.set(side * 0.08, 0.14, -0.02);
    ear.rotation.z = -side * 0.14;
    ear.rotation.x = -0.12;
    head.add(ear);
    rig.ears?.push(ear);
  });
  body.add(head);
  rig.head = head;

  // Front & strong hind legs attached directly to body
  const legPos: [number, number, number, boolean][] = [
    [-0.13, -0.1, 0.16, false],
    [0.13, -0.1, 0.16, false],
    [-0.16, -0.08, -0.16, true],
    [0.16, -0.08, -0.16, true],
  ];
  legPos.forEach(([lx, ly, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: 0.14,
      lowerLength: 0.13,
      radiusTop: isHind ? 0.075 : 0.048,
      radiusMid: isHind ? 0.056 : 0.038,
      radiusBottom: isHind ? 0.048 : 0.034,
      color: fur,
      footStyle: 'paw',
      footColor: fur,
      footAccent: '#d6cbb9',
      isPrimaryTint: true,
      isHindLeg: isHind,
      side: lx < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx, ly, lz);
    if (isHind) {
      // Deep rabbit haunch fold
      hipPivot.rotation.x = -0.52;
      kneePivot.rotation.x = 0.78;
      anklePivot.rotation.x = -0.26;
    } else {
      hipPivot.rotation.x = 0.18;
      kneePivot.rotation.x = -0.24;
      anklePivot.rotation.x = 0.06;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    makePBR({ color: '#ffffff', roughness: 0.92 }),
  );
  tail.position.set(0, -0.04, -0.34);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createDeer(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const coatTex = getDeerSpotsTexture('#a66b3d');
  const legLen = 0.66;
  const bodyY = legLen + 0.24;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.3, 0.3, 0.58, '#ffffff', coatTex, false));

  const neck = new THREE.Group();
  neck.position.set(0, 0.16, 0.42);
  neck.rotation.x = 0.35;
  const neckBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 12),
    makePBR({ color: '#a66b3d', roughness: 0.72 }),
  );
  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 0.48, 14),
    makePBR({ color: '#a66b3d', roughness: 0.72 }),
  );
  neckMesh.position.y = 0.24;
  neckMesh.userData.isPrimaryTint = true;
  neck.add(neckBase, neckMesh);
  body.add(neck);
  rig.neck = neck;

  const head = new THREE.Group();
  head.position.set(0, 0.48, 0.04);
  head.rotation.x = -0.3;
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 18, 14),
    makePBR({ color: '#a66b3d', roughness: 0.72 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const snout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 0.2, 12),
    makePBR({ color: '#c4895a', roughness: 0.7 }),
  );
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.04, 0.18);
  head.add(snout);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 8),
    makeGlossy(0x1f1916, 0.18, 0.05),
  );
  nose.position.set(0, -0.02, 0.28);
  head.add(nose);
  head.add(createEyePair(0.11, 0.04, 0.15, 0.04, 0x261a12));

  // Curved TubeGeometry multi-tine Antlers + Sculpted Ears
  const antlerMat = makeGlossy('#dfd0b8', 0.42, 0.05);
  [-1, 1].forEach((side) => {
    const antler = new THREE.Group();
    const beamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.08, 0.16, -0.02),
      new THREE.Vector3(side * 0.18, 0.34, 0.05),
      new THREE.Vector3(side * 0.14, 0.5, 0.12),
    ]);
    antler.add(new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 14, 0.022, 8, false), antlerMat));

    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.05, 0.1, 0),
      new THREE.Vector3(side * 0.08, 0.16, 0.14),
    ]);
    antler.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.015, 6, false), antlerMat));

    const royalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, 0.26, 0.02),
      new THREE.Vector3(side * 0.26, 0.42, -0.04),
    ]);
    antler.add(new THREE.Mesh(new THREE.TubeGeometry(royalCurve, 8, 0.015, 6, false), antlerMat));

    antler.position.set(side * 0.07, 0.16, -0.02);
    head.add(antler);

    const ear = createSculptedEar({
      shape: 'pointed',
      radius: 0.075,
      color: '#a66b3d',
      isPrimaryTint: true,
    });
    ear.position.set(side * 0.16, 0.1, -0.06);
    ear.rotation.z = -side * 0.85;
    head.add(ear);
    rig.ears?.push(ear);
  });

  neck.add(head);
  rig.head = head;

  [
    [-0.18, 0.34, false],
    [0.18, 0.34, false],
    [-0.18, -0.34, true],
    [0.18, -0.34, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.52,
      radiusTop: 0.068,
      radiusMid: 0.048,
      radiusBottom: 0.036,
      color: '#a66b3d',
      footStyle: 'cloven_hoof',
      footColor: '#a66b3d',
      footAccent: '#1f1916',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.06, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.24;
      kneePivot.rotation.x = 0.38;
      anklePivot.rotation.x = -0.14;
    } else {
      hipPivot.rotation.x = 0.14;
      kneePivot.rotation.x = -0.18;
      anklePivot.rotation.x = 0.04;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.18, 10),
    makePBR({ color: '#f5e8d0', roughness: 0.85 }),
  );
  tail.rotation.x = -0.8;
  tail.position.set(0, 0.08, -0.56);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createHorse(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const coat = '#7c4321';
  const maneCol = '#24150e';
  const legLen = 0.74;
  const bodyY = legLen + 0.32;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.4, 0.38, 0.74, coat));

  const neck = new THREE.Group();
  neck.position.set(0, 0.2, 0.48);
  neck.rotation.x = 0.45;
  const neckBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 14),
    makePBR({ color: coat, roughness: 0.68 }),
  );
  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 0.62, 16),
    makePBR({ color: coat, roughness: 0.68 }),
  );
  neckMesh.position.y = 0.3;
  neckMesh.userData.isPrimaryTint = true;
  neck.add(neckBase, neckMesh);

  for (let i = 0; i < 6; i++) {
    const maneSeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.14, 0.16),
      makePBR({ color: maneCol, roughness: 0.85 }),
    );
    maneSeg.position.set(0, 0.1 + i * 0.1, -0.18);
    neck.add(maneSeg);
  }
  body.add(neck);
  rig.neck = neck;

  const head = new THREE.Group();
  head.position.set(0, 0.6, 0.06);
  head.rotation.x = -0.25;
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 18, 16),
    makePBR({ color: coat, roughness: 0.68 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const muzzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.15, 0.36, 14),
    makePBR({ color: coat, roughness: 0.68 }),
  );
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, -0.05, 0.22);
  muzzle.userData.isPrimaryTint = true;
  head.add(muzzle);

  const noseTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 14, 12),
    makePBR({ color: '#3b2518', roughness: 0.55 }),
  );
  noseTip.position.set(0, -0.05, 0.4);
  head.add(noseTip);
  head.add(createEyePair(0.15, 0.06, 0.14, 0.042, 0x261a12));

  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: 'pointed',
      radius: 0.065,
      color: coat,
      isPrimaryTint: true,
    });
    ear.position.set(side * 0.12, 0.18, -0.04);
    head.add(ear);
    rig.ears?.push(ear);
  });

  neck.add(head);
  rig.head = head;

  [
    [-0.24, 0.42, false],
    [0.24, 0.42, false],
    [-0.24, -0.42, true],
    [0.24, -0.42, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.52,
      radiusTop: 0.095,
      radiusMid: 0.07,
      radiusBottom: 0.052,
      color: coat,
      footStyle: 'solid_hoof',
      footColor: coat,
      footAccent: '#1f1916',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.08, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.22;
      kneePivot.rotation.x = 0.36;
      anklePivot.rotation.x = -0.14;
    } else {
      hipPivot.rotation.x = 0.14;
      kneePivot.rotation.x = -0.18;
      anklePivot.rotation.x = 0.04;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = createCurvedTail(0.66, 0.06, maneCol, maneCol, true);
  tail.position.set(0, 0.1, -0.7);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createCow(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const tex = getCowTexture();
  const legLen = 0.56;
  const bodyY = legLen + 0.34;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.48, 0.44, 0.76, '#ffffff', tex, false));

  const udder = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 12),
    makePBR({ color: '#f3a4b5', roughness: 0.65 }),
  );
  udder.position.set(0, -0.38, -0.25);
  body.add(udder);

  const head = new THREE.Group();
  head.position.set(0, 0.16, 0.74);
  const neckBridge = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 14),
    makePBR({ color: '#ffffff', map: tex, roughness: 0.7 }),
  );
  neckBridge.position.set(0, -0.04, -0.18);
  head.add(neckBridge);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 16),
    makePBR({ color: '#ffffff', map: tex, roughness: 0.7 }),
  );
  head.add(skull);

  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 16, 14),
    makePBR({ color: '#f4a4b4', roughness: 0.58 }),
  );
  muzzle.scale.set(1.15, 0.78, 0.9);
  muzzle.position.set(0, -0.09, 0.22);
  head.add(muzzle);

  [-1, 1].forEach((side) => {
    const nostril = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 8, 8),
      makePBR({ color: '#703a47', roughness: 0.5 }),
    );
    nostril.position.set(side * 0.08, -0.06, 0.4);
    head.add(nostril);

    // Realistic Curved Horns
    const horn = createCurvedHorn(side as -1 | 1, 1.0, '#ebe3cf', '#27272a');
    horn.position.set(side * 0.18, 0.19, -0.02);
    head.add(horn);

    const ear = createSculptedEar({
      shape: 'floppy',
      radius: 0.08,
      color: '#262626',
    });
    ear.position.set(side * 0.26, 0.08, -0.05);
    ear.rotation.z = side * 0.95;
    head.add(ear);
    rig.ears?.push(ear);
  });

  head.add(createEyePair(0.14, 0.06, 0.23, 0.048, 0x261a12));
  body.add(head);
  rig.head = head;

  [
    [-0.28, 0.42, false],
    [0.28, 0.42, false],
    [-0.28, -0.42, true],
    [0.28, -0.42, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.5,
      radiusTop: 0.1,
      radiusMid: 0.08,
      radiusBottom: 0.068,
      color: '#f3f4f6',
      footStyle: 'cloven_hoof',
      footColor: '#f3f4f6',
      footAccent: '#26211d',
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.1, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.18;
      kneePivot.rotation.x = 0.28;
      anklePivot.rotation.x = -0.1;
    } else {
      hipPivot.rotation.x = 0.1;
      kneePivot.rotation.x = -0.12;
      anklePivot.rotation.x = 0.02;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = createCurvedTail(0.55, 0.026, '#f3f4f6', '#262626', true);
  tail.position.set(0, 0.14, -0.74);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createSheep(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const wool = '#f5f2e8';
  const darkFace = '#36302c';
  const legLen = 0.42;

  const body = new THREE.Group();
  body.position.set(0, legLen + 0.28, 0);
  const woolMat = makePBR({ color: wool, roughness: 0.92 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 16), woolMat);
  core.scale.set(1, 0.92, 1.25);
  core.userData.isPrimaryTint = true;
  body.add(core);
  const puffs: [number, number, number, number][] = [
    [0.2, 0.18, 0.18, 0.22],
    [-0.2, 0.18, 0.18, 0.22],
    [0.2, 0.16, -0.18, 0.22],
    [-0.2, 0.16, -0.18, 0.22],
    [0, 0.26, 0, 0.25],
    [0, 0.08, 0.34, 0.22],
    [0, 0.08, -0.34, 0.22],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), woolMat);
    p.position.set(x, y, z);
    p.userData.isPrimaryTint = true;
    body.add(p);
  });

  const head = new THREE.Group();
  head.position.set(0, 0.18, 0.5);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 14),
    makePBR({ color: darkFace, roughness: 0.72 }),
  );
  skull.scale.set(0.95, 1, 1.2);
  head.add(skull);

  const woolCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), woolMat);
  woolCap.position.set(0, 0.14, -0.02);
  woolCap.userData.isPrimaryTint = true;
  head.add(woolCap);
  head.add(createEyePair(0.09, 0.04, 0.18, 0.038, 0x261a12));

  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: 'floppy',
      radius: 0.065,
      color: darkFace,
    });
    ear.position.set(side * 0.18, 0.04, -0.02);
    ear.rotation.z = side * 0.85;
    head.add(ear);
    rig.ears?.push(ear);
  });
  body.add(head);
  rig.head = head;

  [
    [-0.2, 0.24, false],
    [0.2, 0.24, false],
    [-0.2, -0.24, true],
    [0.2, -0.24, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.5,
      radiusTop: 0.06,
      radiusMid: 0.048,
      radiusBottom: 0.04,
      color: darkFace,
      footStyle: 'cloven_hoof',
      footColor: darkFace,
      footAccent: '#1c1917',
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.1, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.16;
      kneePivot.rotation.x = 0.24;
      anklePivot.rotation.x = -0.08;
    } else {
      hipPivot.rotation.x = 0.1;
      kneePivot.rotation.x = -0.12;
      anklePivot.rotation.x = 0.02;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), woolMat);
  tail.position.set(0, -0.02, -0.52);
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createPig(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const pink = '#f4a4b4';
  const snoutPink = '#df798e';
  const legLen = 0.28;
  const bodyY = legLen + 0.3;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.38, 0.36, 0.58, pink));

  const head = new THREE.Group();
  head.position.set(0, 0.1, 0.5);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 18, 16),
    makePBR({ color: pink, roughness: 0.62 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const snout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.12, 16),
    makePBR({ color: snoutPink, roughness: 0.55 }),
  );
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.05, 0.25);
  head.add(snout);

  [-1, 1].forEach((side) => {
    const hole = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      makePBR({ color: '#6b2737', roughness: 0.5 }),
    );
    hole.position.set(side * 0.04, -0.05, 0.31);
    head.add(hole);

    const ear = createSculptedEar({
      shape: 'pointed',
      radius: 0.08,
      color: pink,
      isPrimaryTint: true,
    });
    ear.position.set(side * 0.18, 0.16, 0.04);
    ear.rotation.set(0.75, 0, -side * 0.45);
    head.add(ear);
    rig.ears?.push(ear);
  });

  head.add(createEyePair(0.11, 0.06, 0.22, 0.042, 0x261a12));
  body.add(head);
  rig.head = head;

  [
    [-0.22, 0.28, false],
    [0.22, 0.28, false],
    [-0.22, -0.28, true],
    [0.22, -0.28, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.5,
      radiusTop: 0.075,
      radiusMid: 0.06,
      radiusBottom: 0.048,
      color: pink,
      footStyle: 'cloven_hoof',
      footColor: pink,
      footAccent: '#5c3c36',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.1, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.14;
      kneePivot.rotation.x = 0.22;
      anklePivot.rotation.x = -0.08;
    } else {
      hipPivot.rotation.x = 0.08;
      kneePivot.rotation.x = -0.1;
      anklePivot.rotation.x = 0.02;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tailPivot = new THREE.Group();
  const curl = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.02, 8, 16, Math.PI * 1.65),
    makePBR({ color: pink, roughness: 0.65 }),
  );
  curl.position.z = -0.05;
  tailPivot.add(curl);
  tailPivot.position.set(0, 0.08, -0.56);
  body.add(tailPivot);
  rig.tail = tailPivot;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createDog(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const coat = '#d69e4e';
  const collarRed = '#c93b2b';
  const legLen = 0.4;
  const bodyY = legLen + 0.2;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.26, 0.25, 0.48, coat));

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.032, 10, 18),
    makeGlossy(collarRed, 0.35, 0.1),
  );
  collar.rotation.x = Math.PI / 2 - 0.3;
  collar.position.set(0, 0.16, 0.36);
  body.add(collar);

  const head = new THREE.Group();
  head.position.set(0, 0.3, 0.44);
  const neckBridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.17, 0.2, 14),
    makePBR({ color: coat, roughness: 0.7 }),
  );
  neckBridge.position.set(0, -0.14, -0.06);
  neckBridge.rotation.x = 0.3;
  neckBridge.userData.isPrimaryTint = true;
  head.add(neckBridge);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 18, 16),
    makePBR({ color: coat, roughness: 0.7 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 14, 12),
    makePBR({ color: '#f3dec0', roughness: 0.65 }),
  );
  muzzle.scale.set(1, 0.78, 1.2);
  muzzle.position.set(0, -0.05, 0.18);
  head.add(muzzle);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.046, 10, 8),
    makeGlossy(0x1f1916, 0.18, 0.05),
  );
  nose.position.set(0, -0.01, 0.31);
  head.add(nose);

  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 8, 8),
    makePBR({ color: '#fb7185', roughness: 0.4 }),
  );
  tongue.scale.set(0.9, 0.35, 1.4);
  tongue.position.set(0.02, -0.12, 0.23);
  head.add(tongue);

  head.add(createEyePair(0.09, 0.05, 0.17, 0.04, 0x261a12));

  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: 'floppy',
      radius: 0.075,
      color: '#9c672b',
    });
    ear.position.set(side * 0.19, 0.08, -0.02);
    ear.rotation.z = side * 0.22;
    head.add(ear);
    rig.ears?.push(ear);
  });
  body.add(head);
  rig.head = head;

  [
    [-0.16, 0.26, false],
    [0.16, 0.26, false],
    [-0.16, -0.26, true],
    [0.16, -0.26, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.5,
      radiusTop: 0.062,
      radiusMid: 0.048,
      radiusBottom: 0.04,
      color: coat,
      footStyle: 'paw',
      footColor: coat,
      footAccent: '#26211d',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.06, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.24;
      kneePivot.rotation.x = 0.38;
      anklePivot.rotation.x = -0.14;
    } else {
      hipPivot.rotation.x = 0.14;
      kneePivot.rotation.x = -0.18;
      anklePivot.rotation.x = 0.04;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = createCurvedTail(0.38, 0.036, coat, '#f5e6cc', false);
  tail.position.set(0, 0.08, -0.45);
  tail.rotation.x = 0.6;
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}

export function createCat(): THREE.Group {
  const root = new THREE.Group();
  const rig: RigHandles = {
    legs: [],
    knees: [],
    ankles: [],
    ears: [],
    legKind: 'digitigrade',
  };
  const fur = '#d98a41';
  const cream = '#fdf2e9';
  const legLen = 0.34;
  const bodyY = legLen + 0.18;

  const body = new THREE.Group();
  body.position.set(0, bodyY, 0);
  body.add(createSculptedTorso(0.21, 0.2, 0.42, fur));

  const head = new THREE.Group();
  head.position.set(0, 0.24, 0.36);
  const neckBridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.13, 0.16, 12),
    makePBR({ color: fur, roughness: 0.7 }),
  );
  neckBridge.position.set(0, -0.1, -0.05);
  neckBridge.userData.isPrimaryTint = true;
  head.add(neckBridge);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 16),
    makePBR({ color: fur, roughness: 0.7 }),
  );
  skull.userData.isPrimaryTint = true;
  head.add(skull);

  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    makePBR({ color: cream, roughness: 0.65 }),
  );
  muzzle.scale.set(1.2, 0.75, 0.85);
  muzzle.position.set(0, -0.05, 0.14);
  head.add(muzzle);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 8, 8),
    makePBR({ color: '#f472b6', roughness: 0.45 }),
  );
  nose.position.set(0, -0.02, 0.21);
  head.add(nose);

  head.add(createEyePair(0.08, 0.04, 0.15, 0.038, 0x16a34a));

  [-1, 1].forEach((side) => {
    const ear = createSculptedEar({
      shape: 'pointed',
      radius: 0.068,
      color: fur,
      isPrimaryTint: true,
    });
    ear.position.set(side * 0.12, 0.13, 0);
    ear.rotation.z = -side * 0.28;
    head.add(ear);
    rig.ears?.push(ear);

    for (let w = -1; w <= 1; w += 2) {
      const whisker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6),
        makePBR({ color: 0xffffff, roughness: 0.5 }),
      );
      whisker.rotation.z = Math.PI / 2 + w * 0.12;
      whisker.position.set(side * 0.13, -0.04 + w * 0.02, 0.15);
      head.add(whisker);
    }
  });

  body.add(head);
  rig.head = head;

  [
    [-0.13, 0.22, false],
    [0.13, 0.22, false],
    [-0.13, -0.22, true],
    [0.13, -0.22, true],
  ].forEach(([lx, lz, isHind]) => {
    const { hipPivot, kneePivot, anklePivot } = createAnatomicalLimb({
      upperLength: legLen * 0.55,
      lowerLength: legLen * 0.5,
      radiusTop: 0.048,
      radiusMid: 0.038,
      radiusBottom: 0.032,
      color: fur,
      footStyle: 'paw',
      footColor: cream,
      footAccent: '#f4a4b4',
      isPrimaryTint: true,
      isHindLeg: isHind as boolean,
      side: (lx as number) < 0 ? -1 : 1,
    });
    hipPivot.position.set(lx as number, -0.05, lz as number);
    if (isHind) {
      hipPivot.rotation.x = -0.26;
      kneePivot.rotation.x = 0.42;
      anklePivot.rotation.x = -0.16;
    } else {
      hipPivot.rotation.x = 0.14;
      kneePivot.rotation.x = -0.18;
      anklePivot.rotation.x = 0.04;
    }
    body.add(hipPivot);
    rig.legs?.push(hipPivot);
    rig.knees?.push(kneePivot);
    rig.ankles?.push(anklePivot);
  });

  const tail = createCurvedTail(0.45, 0.026, fur, cream, false);
  tail.position.set(0, 0.05, -0.38);
  tail.rotation.x = 0.85;
  body.add(tail);
  rig.tail = tail;

  root.add(body);
  rig.body = body;
  attachRig(root, rig);
  return root;
}
