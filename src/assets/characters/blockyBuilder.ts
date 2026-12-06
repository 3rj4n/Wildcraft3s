import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import {
  getDynamicPixelFaceTexture,
  getDynamicRobloxFaceTexture,
  getPixelCamoTexture,
  getPixelFaceTexture,
  getRobloxFaceTexture,
  PixelMobKind,
} from '../../engine/textures';
import { attachRig, RigHandles } from '../rigHelpers';
import {
  BLOCKY_ROSTER,
  BlockyAccessory,
  BlockyCharacterSpec,
} from './blockyRoster';

interface BlockyHumanOpts {
  style: 'roblox' | 'voxel';
  headTex?: THREE.Texture;
  skinColor: string;
  torsoColor: string;
  armColor: string;
  legColor: string;
  shoeColor?: string;
  accentColor?: string;
  hairColor?: string;
  hasVoxelHairCap?: boolean;
  accessory?: BlockyAccessory;
  heightScale?: number;
  slimLimbs?: boolean;
}

function attachAccessoryGeometry(
  headGroup: THREE.Group,
  body: THREE.Group,
  accessory: BlockyAccessory,
  accentColor: string,
  torsoW: number,
  torsoH: number,
  torsoD: number,
  style: 'roblox' | 'voxel',
) {
  if (accessory === 'none') return;

  const headTopY = style === 'roblox' ? 0.42 : 0.46;
  const accentMat = makeGlossy(accentColor, 0.28, 0.25);
  const darkMetal = makeGlossy('#334155', 0.25, 0.72);
  const goldMat = makeGlossy('#eab308', 0.22, 0.78);

  if (accessory === 'hardhat') {
    const hatMat = makeGlossy(accentColor || '#eab308', 0.28, 0.15);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hatMat,
    );
    dome.position.y = headTopY - 0.04;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 16), hatMat);
    brim.position.set(0, headTopY - 0.04, 0.04);
    headGroup.add(dome, brim);
  } else if (accessory === 'knight_crest') {
    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.265, 0.24, 16),
      darkMetal,
    );
    helm.position.y = headTopY - 0.04;
    const plume = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.36), accentMat);
    plume.position.set(0, headTopY + 0.12, -0.02);
    headGroup.add(helm, plume);
  } else if (accessory === 'ginger_ponytail') {
    const hairColor = accentColor === '#ea580c' ? '#ea580c' : accentColor;
    const hairMat = makePBR({ color: hairColor, roughness: 0.72 });
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.14, 0.49), hairMat);
    hair.position.set(0, headTopY, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), hairMat);
    tail.position.set(-0.14, headTopY - 0.2, -0.25);
    headGroup.add(hair, tail);
  } else if (accessory === 'crown' || accessory === 'crown_cape') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.09, 12), goldMat);
    base.position.y = headTopY + 0.03;
    headGroup.add(base);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), goldMat);
      spike.position.set(Math.cos(a) * 0.2, headTopY + 0.11, Math.sin(a) * 0.2);
      headGroup.add(spike);
    }
    if (accessory === 'crown_cape') {
      const cape = new THREE.Mesh(
        new THREE.BoxGeometry(torsoW * 0.94, torsoH * 1.15, 0.04),
        makePBR({ color: accentColor, roughness: 0.65 }),
      );
      cape.position.set(0, torsoH * 0.38, -torsoD * 0.56);
      cape.rotation.x = 0.14;
      body.add(cape);
    }
  } else if (accessory === 'tophat') {
    const hatMat = makePBR({ color: '#18181b', roughness: 0.55 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 18), hatMat);
    brim.position.y = headTopY + 0.01;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.28, 18), hatMat);
    crown.position.y = headTopY + 0.16;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 18), accentMat);
    band.position.y = headTopY + 0.05;
    headGroup.add(brim, crown, band);
  } else if (accessory === 'wizard_hat' || accessory === 'witch_hat') {
    const hatCol = accessory === 'witch_hat' ? '#3b0764' : '#1e1b4b';
    const hatMat = makePBR({ color: hatCol, roughness: 0.7 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 18), hatMat);
    brim.position.y = headTopY;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 14), hatMat);
    cone.position.set(0, headTopY + 0.22, -0.02);
    cone.rotation.x = -0.15;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.05, 14), accentMat);
    band.position.y = headTopY + 0.04;
    headGroup.add(brim, cone, band);
  } else if (accessory === 'pirate_hat') {
    const hatMat = makePBR({ color: '#18181b', roughness: 0.65 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.18, 3), hatMat);
    crown.position.y = headTopY + 0.08;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.06), goldMat);
    trim.position.set(0, headTopY + 0.08, 0.21);
    headGroup.add(crown, trim);
  } else if (accessory === 'headphones') {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.03, 8, 18, Math.PI),
      darkMetal,
    );
    band.position.y = headTopY - 0.14;
    const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 12), accentMat);
    cupL.rotation.z = Math.PI * 0.5;
    cupL.position.set(-0.27, headTopY * 0.5, 0);
    const cupR = cupL.clone();
    cupR.position.x = 0.27;
    headGroup.add(band, cupL, cupR);
  } else if (accessory === 'hood') {
    const hoodMat = makePBR({ color: accentColor, roughness: 0.72 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.1, 0.52), hoodMat);
    top.position.set(0, headTopY + 0.02, -0.01);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.44, 0.1), hoodMat);
    back.position.set(0, headTopY * 0.52, -0.23);
    headGroup.add(top, back);
  } else if (accessory === 'halo') {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.03, 10, 24),
      makePBR({
        color: '#fef08a',
        emissive: '#facc15',
        emissiveIntensity: 1.2,
        roughness: 0.2,
      }),
    );
    halo.rotation.x = Math.PI * 0.5;
    halo.position.y = headTopY + 0.16;
    headGroup.add(halo);
  } else if (accessory === 'horns') {
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 10), accentMat);
      horn.position.set(side * 0.17, headTopY + 0.1, 0);
      horn.rotation.z = -side * 0.32;
      headGroup.add(horn);
    });
  } else if (accessory === 'antlers') {
    const antMat = makePBR({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.25, roughness: 0.55 });
    [-1, 1].forEach((side) => {
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.06), antMat);
      stem.position.set(side * 0.22, headTopY + 0.06, 0);
      stem.rotation.z = -side * 0.35;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), antMat);
      tip.position.set(side * 0.28, headTopY + 0.16, 0.04);
      headGroup.add(stem, tip);
    });
  } else if (accessory === 'cat_ears') {
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), accentMat);
      ear.position.set(side * 0.16, headTopY + 0.06, 0.02);
      ear.rotation.y = Math.PI * 0.25;
      ear.rotation.z = -side * 0.18;
      headGroup.add(ear);
    });
  } else if (accessory === 'bunny_ears') {
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.06), accentMat);
      ear.position.set(side * 0.13, headTopY + 0.16, 0);
      ear.rotation.z = -side * 0.12;
      headGroup.add(ear);
    });
  } else if (accessory === 'cape') {
    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(torsoW * 0.94, torsoH * 1.15, 0.04),
      makePBR({ color: accentColor, roughness: 0.65 }),
    );
    cape.position.set(0, torsoH * 0.38, -torsoD * 0.56);
    cape.rotation.x = 0.14;
    body.add(cape);
  } else if (accessory === 'wings' || accessory === 'elytra') {
    const wMat = makePBR({
      color: accentColor,
      roughness: 0.45,
      metalness: accessory === 'elytra' ? 0.35 : 0.1,
    });
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.62, 0.04),
        wMat,
      );
      wing.position.set(side * 0.3, torsoH * 0.52, -torsoD * 0.62);
      wing.rotation.y = side * 0.35;
      wing.rotation.z = -side * 0.25;
      body.add(wing);
    });
  } else if (accessory === 'jetpack') {
    const packMat = makeGlossy('#e2e8f0', 0.25, 0.65);
    [-0.11, 0.11].forEach((ox) => {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.48, 12), packMat);
      tank.position.set(ox, torsoH * 0.55, -torsoD * 0.72);
      const nozzle = new THREE.Mesh(
        new THREE.ConeGeometry(0.07, 0.12, 10),
        makePBR({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.7 }),
      );
      nozzle.rotation.x = Math.PI;
      nozzle.position.set(ox, torsoH * 0.2, -torsoD * 0.72);
      body.add(tank, nozzle);
    });
  } else if (accessory === 'backpack') {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(torsoW * 0.76, torsoH * 0.68, 0.2),
      makePBR({ color: accentColor, roughness: 0.7 }),
    );
    pack.position.set(0, torsoH * 0.52, -torsoD * 0.72);
    body.add(pack);
  } else if (accessory === 'sword_back') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.03), accentMat);
    blade.position.set(0.05, torsoH * 0.58, -torsoD * 0.6);
    blade.rotation.z = -0.55;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), goldMat);
    guard.position.set(0.22, torsoH * 0.9, -torsoD * 0.6);
    guard.rotation.z = -0.55;
    body.add(blade, guard);
  } else if (accessory === 'pickaxe_back') {
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.78, 0.05),
      makePBR({ color: '#78350f', roughness: 0.8 }),
    );
    handle.position.set(0, torsoH * 0.55, -torsoD * 0.62);
    handle.rotation.z = 0.55;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.06), accentMat);
    head.position.set(-0.2, torsoH * 0.84, -torsoD * 0.62);
    head.rotation.z = 0.55;
    body.add(handle, head);
  } else if (accessory === 'helmet_visor') {
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.48, 0.5), darkMetal);
    shell.position.set(0, headTopY * 0.54, -0.02);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.06),
      makePBR({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.65, roughness: 0.15 }),
    );
    visor.position.set(0, headTopY * 0.54, 0.24);
    headGroup.add(shell, visor);
  } else if (accessory === 'golem_shoulders') {
    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.24, 0.34),
        makeGlossy(accentColor, 0.35, 0.55),
      );
      pauldron.position.set(side * (torsoW * 0.55 + 0.1), torsoH - 0.04, 0);
      body.add(pauldron);
    });
  } else if (accessory === 'villager_hat') {
    const strawMat = makePBR({ color: '#eab308', roughness: 0.85 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.03, 16), strawMat);
    brim.position.y = headTopY;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 16), strawMat);
    crown.position.y = headTopY + 0.08;
    headGroup.add(brim, crown);
  } else if (accessory === 'santa_hat') {
    const redMat = makePBR({ color: '#dc2626', roughness: 0.72 });
    const whiteMat = makePBR({ color: '#f8fafc', roughness: 0.85 });
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 16), whiteMat);
    trim.position.y = headTopY;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 14), redMat);
    cone.position.set(0, headTopY + 0.2, -0.04);
    cone.rotation.x = -0.25;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), whiteMat);
    pom.position.set(0, headTopY + 0.36, -0.12);
    headGroup.add(trim, cone, pom);
  } else if (accessory === 'chef_hat') {
    const whiteMat = makePBR({ color: '#f8fafc', roughness: 0.75 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), whiteMat);
    band.position.y = headTopY + 0.05;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), whiteMat);
    puff.scale.set(1.05, 0.75, 1.05);
    puff.position.y = headTopY + 0.2;
    headGroup.add(band, puff);
  } else if (accessory === 'police_cap' || accessory === 'fedora') {
    const capMat = makePBR({ color: accessory === 'fedora' ? '#451a03' : '#1e3a8a', roughness: 0.6 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.14, 16), capMat);
    crown.position.y = headTopY + 0.05;
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.03, 16, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
      capMat,
    );
    visor.position.set(0, headTopY, 0.05);
    headGroup.add(crown, visor);
  } else if (accessory === 'sunglasses') {
    const frameMat = makeGlossy('#09090b', 0.15, 0.4);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), frameMat);
    bridge.position.set(0, headTopY * 0.56, 0.245);
    headGroup.add(bridge);
  } else if (accessory === 'samurai_helm') {
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 12), darkMetal);
    helm.position.y = headTopY - 0.02;
    [-1, 1].forEach((side) => {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.04), goldMat);
      crest.position.set(side * 0.12, headTopY + 0.14, 0.22);
      crest.rotation.z = -side * 0.45;
      headGroup.add(crest);
    });
    headGroup.add(helm);
  } else if (accessory === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      makePBR({ color: accentColor, roughness: 0.82 }),
    );
    beanie.position.y = headTopY - 0.06;
    headGroup.add(beanie);
  } else if (accessory === 'antenna') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), darkMetal);
    stem.position.y = headTopY + 0.1;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 10),
      makePBR({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.9 }),
    );
    bulb.position.y = headTopY + 0.22;
    headGroup.add(stem, bulb);
  }
}

function buildBlockyBiped(opts: BlockyHumanOpts): THREE.Group {
  const root = new THREE.Group();
  const s = opts.heightScale ?? 1;
  const limbW = opts.slimLimbs ? 0.14 : 0.24;
  const limbD = opts.slimLimbs ? 0.14 : 0.24;
  const armW = opts.slimLimbs ? 0.12 : 0.21;

  const skinMat = makePBR({ color: opts.skinColor, roughness: 0.55 });
  const torsoMat = makePBR({ color: opts.torsoColor, roughness: 0.55 });
  const armMat = makePBR({ color: opts.armColor, roughness: 0.58 });
  const legMat = makePBR({ color: opts.legColor, roughness: 0.65 });
  const shoeMat = makePBR({ color: opts.shoeColor ?? opts.legColor, roughness: 0.72 });

  const body = new THREE.Group();
  const legLen = 0.72 * s;
  const torsoH = 0.68 * s;
  const torsoW = opts.slimLimbs ? 0.42 : 0.52;
  const torsoD = opts.slimLimbs ? 0.22 : 0.28;

  body.position.y = legLen;

  // Blocky Torso
  const torsoMesh = new THREE.Mesh(
    new THREE.BoxGeometry(torsoW, torsoH, torsoD),
    torsoMat,
  );
  torsoMesh.position.y = torsoH * 0.5;
  torsoMesh.userData.isPrimaryTint = true;
  body.add(torsoMesh);

  if (opts.style === 'roblox') {
    const stud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12),
      makeGlossy(opts.torsoColor, 0.3, 0.2),
    );
    stud.position.set(0, torsoH + 0.015, 0);
    body.add(stud);
  } else {
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(torsoW + 0.02, 0.08, torsoD + 0.02),
      makePBR({ color: opts.accentColor ?? '#1e293b', roughness: 0.75 }),
    );
    belt.position.y = 0.07;
    body.add(belt);
  }

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.y = torsoH + 0.02;

  if (opts.style === 'roblox') {
    const headMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.42, 18),
      skinMat,
    );
    headMesh.position.y = 0.21;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat,
    );
    cap.scale.set(1, 0.32, 1);
    cap.position.y = 0.42;
    const bot = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      skinMat,
    );
    bot.scale.set(1, 0.32, 1);
    bot.position.y = 0.02;

    const facePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.32),
      new THREE.MeshBasicMaterial({ map: opts.headTex }),
    );
    facePlane.position.set(0, 0.22, 0.242);
    headGroup.add(headMesh, cap, bot, facePlane);
  } else {
    const headSize = 0.46;
    const sideMat = skinMat;
    const topMat = opts.hasVoxelHairCap && opts.hairColor
      ? makePBR({ color: opts.hairColor, roughness: 0.72 })
      : skinMat;
    const faceMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: opts.headTex,
      roughness: 0.65,
    });
    const headMesh = new THREE.Mesh(
      new THREE.BoxGeometry(headSize, headSize, headSize),
      [sideMat, sideMat, topMat, sideMat, faceMat, topMat],
    );
    headMesh.position.y = headSize * 0.5;
    headGroup.add(headMesh);
  }

  attachAccessoryGeometry(
    headGroup,
    body,
    opts.accessory ?? 'none',
    opts.accentColor ?? '#facc15',
    torsoW,
    torsoH,
    torsoD,
    opts.style,
  );

  body.add(headGroup);

  // Articulated Blocky Arms
  const arms: THREE.Object3D[] = [];
  const elbows: THREE.Object3D[] = [];
  const wrists: THREE.Object3D[] = [];
  const upperArmLen = 0.32 * s;
  const lowerArmLen = 0.32 * s;

  [-1, 1].forEach((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (torsoW * 0.5 + armW * 0.55), torsoH - 0.06, 0);

    const upperArm = new THREE.Mesh(
      new THREE.BoxGeometry(armW, upperArmLen, armW),
      armMat,
    );
    upperArm.position.y = -upperArmLen * 0.5;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -upperArmLen;

    const lowerArm = new THREE.Mesh(
      new THREE.BoxGeometry(armW * 0.96, lowerArmLen, armW * 0.96),
      opts.style === 'voxel' ? skinMat : armMat,
    );
    lowerArm.position.y = -lowerArmLen * 0.5;
    elbow.add(lowerArm);

    const wrist = new THREE.Group();
    wrist.position.y = -lowerArmLen;
    elbow.add(wrist);

    shoulder.add(elbow);
    body.add(shoulder);
    arms.push(shoulder);
    elbows.push(elbow);
    wrists.push(wrist);
  });

  // Articulated Blocky Legs
  const legs: THREE.Object3D[] = [];
  const knees: THREE.Object3D[] = [];
  const ankles: THREE.Object3D[] = [];
  const upperLegLen = legLen * 0.52;
  const lowerLegLen = legLen * 0.48;

  [-1, 1].forEach((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * (torsoW * 0.26), 0, 0);

    const thigh = new THREE.Mesh(
      new THREE.BoxGeometry(limbW, upperLegLen, limbD),
      legMat,
    );
    thigh.position.y = -upperLegLen * 0.5;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -upperLegLen;

    const shin = new THREE.Mesh(
      new THREE.BoxGeometry(limbW * 0.96, lowerLegLen - 0.08, limbD * 0.96),
      legMat,
    );
    shin.position.y = -(lowerLegLen - 0.08) * 0.5;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.y = -(lowerLegLen - 0.08);
    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(limbW * 0.98, 0.1, limbD * 1.06),
      shoeMat,
    );
    boot.position.set(0, -0.04, 0.01);
    ankle.add(boot);
    knee.add(ankle);

    hip.add(knee);
    body.add(hip);
    legs.push(hip);
    knees.push(knee);
    ankles.push(ankle);
  });

  root.add(body);
  const rig: RigHandles = {
    body,
    head: headGroup,
    arms,
    elbows,
    wrists,
    legs,
    knees,
    ankles,
    legKind: 'human',
  };
  attachRig(root, rig);
  return root;
}

function buildCreeperVariant(palette: string[]): THREE.Group {
  const root = new THREE.Group();
  const camoTex = getPixelCamoTexture(palette);
  const camoMat = makePBR({ color: '#ffffff', map: camoTex, roughness: 0.72 });
  const faceMat = new THREE.MeshStandardMaterial({
    color: palette[0] ?? '#ffffff',
    map: getPixelFaceTexture('creeper' as PixelMobKind),
    roughness: 0.72,
  });

  const body = new THREE.Group();
  body.position.y = 0.42;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.28), camoMat);
  torso.position.y = 0.44;
  torso.userData.isPrimaryTint = true;
  body.add(torso);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.48, 0.48),
    [camoMat, camoMat, camoMat, camoMat, faceMat, camoMat],
  );
  head.position.y = 1.12;
  head.userData.isPrimaryTint = true;
  body.add(head);

  const legs: THREE.Object3D[] = [];
  const knees: THREE.Object3D[] = [];
  const ankles: THREE.Object3D[] = [];
  [
    [-0.14, 0.18],
    [0.14, 0.18],
    [-0.14, -0.18],
    [0.14, -0.18],
  ].forEach(([lx, lz]) => {
    const hip = new THREE.Group();
    hip.position.set(lx, 0, lz);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.2), camoMat);
    foot.position.y = -0.21;
    foot.userData.isPrimaryTint = true;
    const knee = new THREE.Group();
    knee.position.y = -0.4;
    const ankle = new THREE.Group();
    hip.add(foot, knee);
    knee.add(ankle);
    body.add(hip);
    legs.push(hip);
    knees.push(knee);
    ankles.push(ankle);
  });

  root.add(body);
  attachRig(root, { body, head, legs, knees, ankles, legKind: 'pillar' });
  return root;
}

export function createBlockyFromSpec(spec: BlockyCharacterSpec): THREE.Group {
  if (spec.variant === 'creeper_quad') {
    return buildCreeperVariant(
      spec.creeperPalette ?? ['#4ade80', '#22c55e', '#16a34a', '#15803d'],
    );
  }
  if (spec.brand === 'roblox') {
    return buildBlockyBiped({
      style: 'roblox',
      headTex: getDynamicRobloxFaceTexture(spec.skin, spec.rblxExpr ?? 'classic'),
      skinColor: spec.skin,
      torsoColor: spec.torso,
      armColor: spec.arm,
      legColor: spec.leg,
      shoeColor: spec.shoe ?? spec.leg,
      accentColor: spec.accent,
      accessory: spec.accessory,
      heightScale: spec.heightScale,
      slimLimbs: spec.slimLimbs,
    });
  }

  const hairStyle = spec.pixelFace?.hairStyle ?? 'short';
  const hasHairCap =
    hairStyle === 'short' || hairStyle === 'bangs' || hairStyle === 'bandana';
  return buildBlockyBiped({
    style: 'voxel',
    headTex: getDynamicPixelFaceTexture({
      key: spec.id,
      skin: spec.skin,
      hair: spec.pixelFace?.hair ?? spec.hair,
      hairStyle,
      eyeColor: spec.pixelFace?.eyeColor ?? '#1d4ed8',
      sclera: spec.pixelFace?.sclera,
      beard: spec.pixelFace?.beard,
      mouth: spec.pixelFace?.mouth,
    }),
    skinColor: spec.skin,
    torsoColor: spec.torso,
    armColor: spec.arm,
    legColor: spec.leg,
    shoeColor: spec.shoe ?? '#334155',
    accentColor: spec.accent,
    hairColor: spec.pixelFace?.hair ?? spec.hair,
    hasVoxelHairCap: hasHairCap,
    accessory: spec.accessory,
    heightScale: spec.heightScale,
    slimLimbs: spec.slimLimbs,
  });
}

export const BLOCKY_BUILDERS: Record<string, () => THREE.Group> = Object.fromEntries(
  BLOCKY_ROSTER.map((spec) => [spec.id, () => createBlockyFromSpec(spec)]),
);

// Original 8 Core Blocky Characters
export function createBloxNoob(): THREE.Group {
  return buildBlockyBiped({
    style: 'roblox',
    headTex: getRobloxFaceTexture('#facc15', 'classic'),
    skinColor: '#facc15',
    torsoColor: '#0284c7',
    armColor: '#facc15',
    legColor: '#65a30d',
    shoeColor: '#65a30d',
  });
}

export function createBloxHero(): THREE.Group {
  return buildBlockyBiped({
    style: 'roblox',
    headTex: getRobloxFaceTexture('#fde68a', 'cool'),
    skinColor: '#fde68a',
    torsoColor: '#dc2626',
    armColor: '#334155',
    legColor: '#1e293b',
    shoeColor: '#0f172a',
    accentColor: '#dc2626',
    accessory: 'knight_crest',
  });
}

export function createBloxBuilder(): THREE.Group {
  return buildBlockyBiped({
    style: 'roblox',
    headTex: getRobloxFaceTexture('#facc15', 'builder'),
    skinColor: '#facc15',
    torsoColor: '#f97316',
    armColor: '#facc15',
    legColor: '#1d4ed8',
    shoeColor: '#334155',
    accentColor: '#eab308',
    accessory: 'hardhat',
  });
}

export function createVoxelMiner(): THREE.Group {
  return buildBlockyBiped({
    style: 'voxel',
    headTex: getPixelFaceTexture('miner'),
    skinColor: '#d49a6a',
    torsoColor: '#06b6d4',
    armColor: '#06b6d4',
    legColor: '#3730a3',
    shoeColor: '#475569',
    hairColor: '#3e2723',
    hasVoxelHairCap: true,
  });
}

export function createVoxelRanger(): THREE.Group {
  return buildBlockyBiped({
    style: 'voxel',
    headTex: getPixelFaceTexture('ranger'),
    skinColor: '#f0c4a0',
    torsoColor: '#16a34a',
    armColor: '#16a34a',
    legColor: '#78350f',
    shoeColor: '#451a03',
    accentColor: '#ea580c',
    hairColor: '#ea580c',
    hasVoxelHairCap: true,
    accessory: 'ginger_ponytail',
    slimLimbs: true,
  });
}

export function createVoxelCreeper(): THREE.Group {
  return buildCreeperVariant(['#4ade80', '#22c55e', '#16a34a', '#15803d']);
}

export function createVoxelEnderman(): THREE.Group {
  return buildBlockyBiped({
    style: 'voxel',
    headTex: getPixelFaceTexture('enderman'),
    skinColor: '#09090b',
    torsoColor: '#18181b',
    armColor: '#09090b',
    legColor: '#09090b',
    shoeColor: '#18181b',
    heightScale: 1.42,
    slimLimbs: true,
  });
}

export function createVoxelZombie(): THREE.Group {
  return buildBlockyBiped({
    style: 'voxel',
    headTex: getPixelFaceTexture('zombie'),
    skinColor: '#4d7c0f',
    torsoColor: '#0891b2',
    armColor: '#0891b2',
    legColor: '#1e3a8a',
    shoeColor: '#334155',
  });
}
