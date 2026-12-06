import * as THREE from 'three';
import { makeGlossy, makePBR } from '../../engine/materials';
import { RigHandles } from '../rigHelpers';

export interface HumanFaceSpec {
  id: string;
  skinColor: string;
  hairColor: string;
  lipColor: string;
  eyeColor: number;
  isStickman?: boolean;
  isFemale?: boolean;
  isElder?: boolean;
  isRobot?: boolean;
  isAlien?: boolean;
  hasBeard?: boolean;
  hasEyepatch?: boolean;
  hasHat?:
    | 'explorer'
    | 'farmer'
    | 'cap'
    | 'wizard'
    | 'pirate'
    | 'astronaut'
    | 'knight'
    | 'ninja'
    | 'none';
  hasGlasses?: boolean;
}

const HEAD_SX = 0.92;
const HEAD_SY = 1.06;
const HEAD_SZ = 0.96;

function shiftHexColor(hex: string, factor: number): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(
    hsl.h,
    THREE.MathUtils.clamp(hsl.s + (factor < 1 ? 0.08 : -0.04), 0, 1),
    THREE.MathUtils.clamp(hsl.l * factor, 0.05, 0.95),
  );
  return `#${c.getHexString()}`;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Exact sculpted head surface evaluator matching the deformed head mesh!
 * Returns the Z coordinate on the front (+Z) of the sculpted face for any (x, y).
 */
function evaluateSculptedFaceZ(x: number, y: number, r: number): number {
  const rx = r * HEAD_SX;
  const ry = r * HEAD_SY;
  const rz = r * HEAD_SZ;

  // Approximate inverse jaw taper for X
  const jawT = smoothstep(0.0, -ry, y);
  const xScale = 1 - 0.16 * jawT;
  const nx = x / (rx * xScale);
  const ny = y / ry;
  const inside = Math.max(0.02, 1 - nx * nx - ny * ny);
  let z = rz * Math.sqrt(inside);

  // Subtle orbital eye socket indent around (±0.068, 0.022)
  const dEyeL = Math.hypot(x + 0.068, y - 0.022);
  const dEyeR = Math.hypot(x - 0.068, y - 0.022);
  const eyeSocket = Math.exp(-Math.pow(Math.min(dEyeL, dEyeR) / 0.042, 2));
  z -= 0.013 * eyeSocket;

  // Subtle chin forward projection
  const chinPush = smoothstep(-0.04, -ry * 0.85, y) * Math.exp(-Math.pow(x / 0.075, 2));
  z += 0.008 * chinPush;

  return z;
}

function createSculptedHeadGeometry(r: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(r, 40, 30);
  const pos = geo.attributes.position;
  const ry = r * HEAD_SY;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * HEAD_SX;
    let y = pos.getY(i) * HEAD_SY;
    let z = pos.getZ(i) * HEAD_SZ;

    // Gentle jaw & chin taper on lower half
    const jawT = smoothstep(0.0, -ry, y);
    x *= 1 - 0.16 * jawT;

    if (z > 0) {
      // Subtle eye socket depression so eyeballs sit naturally inside the face
      const dEyeL = Math.hypot(x + 0.068, y - 0.022);
      const dEyeR = Math.hypot(x - 0.068, y - 0.022);
      const eyeSocket = Math.exp(-Math.pow(Math.min(dEyeL, dEyeR) / 0.042, 2));
      z -= 0.013 * eyeSocket;

      // Subtle chin contour
      const chinPush = smoothstep(-0.04, -ry * 0.85, y) * Math.exp(-Math.pow(x / 0.075, 2));
      z += 0.008 * chinPush;
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createHumanEar(side: -1 | 1, skinColor: string, shadowColor: string): THREE.Group {
  const ear = new THREE.Group();
  const skinMat = makePBR({ color: skinColor, roughness: 0.56 });
  const innerMat = makePBR({ color: shadowColor, roughness: 0.65 });

  // Outer helix rim
  const helix = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.01, 8, 16, Math.PI * 1.45),
    skinMat,
  );
  helix.rotation.z = side === 1 ? -Math.PI * 0.72 : Math.PI * 0.28;
  helix.scale.set(0.7, 1.15, 0.65);
  ear.add(helix);

  // Inner concha bowl
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), innerMat);
  bowl.scale.set(0.6, 1.0, 0.35);
  bowl.position.set(-side * 0.004, 0, -0.003);
  ear.add(bowl);

  // Rounded earlobe
  const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), skinMat);
  lobe.scale.set(0.85, 1.05, 0.72);
  lobe.position.set(0, -0.032, 0.002);
  ear.add(lobe);

  ear.rotation.y = side * 0.22;
  ear.rotation.x = -0.06;
  return ear;
}

function createHumanEye(
  side: -1 | 1,
  irisColor: number,
  skinColor: string,
  hasLashes: boolean,
): { eyeGroup: THREE.Group; upperLidPivot: THREE.Group } {
  const eyeGroup = new THREE.Group();
  const r = 0.0285;

  // Warm ivory sclera seated neatly inside the sculpted eye socket
  const sclera = new THREE.Mesh(
    new THREE.SphereGeometry(r, 18, 16),
    makePBR({ color: 0xfaf8f5, roughness: 0.14, metalness: 0 }),
  );
  sclera.scale.set(1.12, 0.94, 0.82);
  sclera.userData.lockMaterial = true;
  eyeGroup.add(sclera);

  // Iris hugging the front sclera curve
  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.56, 16, 12),
    makePBR({ color: irisColor, roughness: 0.2, metalness: 0.05 }),
  );
  iris.scale.set(1.05, 1.0, 0.34);
  iris.position.z = r * 0.62;
  iris.userData.lockMaterial = true;
  eyeGroup.add(iris);

  // Crisp pupil in front of iris
  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.28, 12, 10),
    makeGlossy(0x0f172a, 0.05, 0.05),
  );
  pupil.scale.set(1, 1, 0.32);
  pupil.position.z = r * 0.78;
  pupil.userData.lockMaterial = true;
  eyeGroup.add(pupil);

  // Subtle catchlight
  const catchlight = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.11, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  catchlight.position.set(r * 0.18, r * 0.18, r * 0.87);
  catchlight.userData.lockMaterial = true;
  eyeGroup.add(catchlight);

  // Articulated Upper Eyelid wrapping tight around sclera
  const upperLidPivot = new THREE.Group();
  const lidMat = makePBR({ color: skinColor, roughness: 0.56 });
  const upperLid = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.07, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    lidMat,
  );
  upperLid.scale.set(1.14, 0.96, 0.86);
  upperLidPivot.rotation.x = -0.32;
  upperLidPivot.add(upperLid);

  // Sleek upper lash line
  const lashMat = makePBR({ color: 0x1e1815, roughness: 0.72 });
  const lash = new THREE.Mesh(
    new THREE.TorusGeometry(r * 1.05, hasLashes ? 0.004 : 0.0026, 6, 16, Math.PI * 0.86),
    lashMat,
  );
  lash.scale.set(1.1, 0.92, 0.85);
  lash.rotation.x = Math.PI / 2 - 0.08;
  lash.rotation.z = Math.PI * 0.07;
  lash.position.set(0, r * 0.1, r * 0.04);
  lash.userData.lockMaterial = true;
  upperLidPivot.add(lash);

  if (hasLashes) {
    const flick = new THREE.Mesh(new THREE.ConeGeometry(0.0026, 0.013, 6), lashMat);
    flick.rotation.z = -side * 0.95;
    flick.position.set(side * r * 1.02, r * 0.16, r * 0.26);
    flick.userData.lockMaterial = true;
    upperLidPivot.add(flick);
  }

  eyeGroup.add(upperLidPivot);

  // Lower eyelid crease
  const lowerLid = new THREE.Mesh(
    new THREE.TorusGeometry(r * 1.03, 0.0032, 6, 14, Math.PI * 0.76),
    lidMat,
  );
  lowerLid.scale.set(1.1, 0.92, 0.85);
  lowerLid.rotation.x = -Math.PI / 2 + 0.18;
  lowerLid.rotation.z = Math.PI * 1.12;
  lowerLid.position.set(0, -r * 0.14, r * 0.04);
  eyeGroup.add(lowerLid);

  return { eyeGroup, upperLidPivot };
}

function createHairLock(
  points: [number, number, number][],
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius, 8, false), mat);
}

/**
 * Helper to snap a hair strand point smoothly onto the head ellipsoid shell!
 */
function shellPt(
  nx: number,
  ny: number,
  nz: number,
  r: number,
  offset = 1.02,
): [number, number, number] {
  const len = Math.hypot(nx, ny, nz) || 1;
  return [
    (nx / len) * r * HEAD_SX * offset,
    (ny / len) * r * HEAD_SY * offset,
    (nz / len) * r * HEAD_SZ * offset,
  ];
}

function buildHumanHairstyle(
  head: THREE.Group,
  spec: HumanFaceSpec,
  headRadius: number,
) {
  const hairMat = makePBR({ color: spec.hairColor, roughness: 0.72, metalness: 0.04 });
  const r = headRadius;

  // Parent group scaled to exact head ellipsoid proportions so any rotated hemisphere/band hugs skull uniformly!
  const hairShell = new THREE.Group();
  hairShell.scale.set(HEAD_SX, HEAD_SY, HEAD_SZ);
  head.add(hairShell);

  if (spec.id === 'old_man') {
    const backSkullHair = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.035, 22, 16, Math.PI * 0.85, Math.PI * 1.3, Math.PI * 0.25, Math.PI * 0.45),
      hairMat,
    );
    hairShell.add(backSkullHair);

    [-1, 1].forEach((side) => {
      head.add(
        createHairLock(
          [
            shellPt(side * 0.88, 0.26, 0.22, r, 1.01),
            shellPt(side * 0.98, 0.14, -0.18, r, 1.02),
            shellPt(side * 0.65, 0.08, -0.74, r, 1.02),
          ],
          0.022,
          hairMat,
        ),
      );
      const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.045, 4, 8), hairMat);
      sideburn.position.set(side * r * HEAD_SX * 0.94, 0.01, 0.032);
      head.add(sideburn);
    });
    return;
  }

  if (spec.id === 'female' || spec.id === 'old_woman' || spec.id === 'teacher') {
    const partOffset = spec.id === 'teacher' ? 0.04 : 0;
    const baseCap = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.04, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hairMat,
    );
    baseCap.rotation.x = -0.32;
    hairShell.add(baseCap);

    [-1, 1].forEach((side) => {
      head.add(
        createHairLock(
          [
            shellPt(partOffset, 0.86, 0.44, r, 1.03),
            shellPt(side * 0.48, 0.68, 0.62, r, 1.03),
            shellPt(side * 0.88, 0.28, 0.28, r, 1.02),
            shellPt(side * 0.95, -0.15, -0.14, r, 1.01),
          ],
          spec.id === 'old_woman' ? 0.028 : 0.025,
          hairMat,
        ),
      );

      head.add(
        createHairLock(
          [
            shellPt(side * 0.72, 0.52, -0.2, r, 1.03),
            shellPt(side * 0.92, 0.05, -0.34, r, 1.03),
            shellPt(side * 0.58, -0.42, -0.68, r, 1.01),
          ],
          0.028,
          hairMat,
        ),
      );
    });

    const backCap = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.03, 20, 14, Math.PI * 0.85, Math.PI * 1.3, Math.PI * 0.24, Math.PI * 0.52),
      hairMat,
    );
    backCap.rotation.x = -0.18;
    hairShell.add(backCap);

    if (spec.id === 'female') {
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.052, 0.011, 8, 16),
        makeGlossy('#f43f5e', 0.3, 0.1),
      );
      tie.position.set(0, 0.08, -r * HEAD_SZ * 0.96);
      tie.rotation.x = 0.35;
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), hairMat);
      bun.scale.set(1.05, 0.92, 0.88);
      bun.position.set(0, 0.11, -r * HEAD_SZ * 1.12);
      head.add(tie, bun);
    } else if (spec.id === 'old_woman') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), hairMat);
      bun.scale.set(1.12, 0.9, 0.82);
      bun.position.set(0, -0.02, -r * HEAD_SZ * 1.08);
      head.add(bun);
    } else if (spec.id === 'teacher') {
      const bob = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.94, r * 1.04, 0.17, 18, 1, true, Math.PI * 0.38, Math.PI * 1.24),
        makePBR({ color: spec.hairColor, roughness: 0.72, metalness: 0.04, side: THREE.DoubleSide }),
      );
      bob.position.set(0, -0.09, -0.02);
      hairShell.add(bob);
    }
    return;
  }

  // Male / Child / Explorer / Farmer / Superhero: snug skull-hugging hair + styled front fringe
  const scalpCap = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.04, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  scalpCap.rotation.x = -0.26;
  hairShell.add(scalpCap);

  const nape = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.03, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.42),
    hairMat,
  );
  nape.rotation.x = -1.25;
  hairShell.add(nape);

  [-1, 1].forEach((side) => {
    const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.048, 4, 8), hairMat);
    sideburn.position.set(side * r * HEAD_SX * 0.95, 0.015, 0.032);
    head.add(sideburn);
  });

  if (spec.id === 'superhero') {
    [-0.25, 0, 0.25].forEach((ox) => {
      head.add(
        createHairLock(
          [
            shellPt(ox, 0.64, 0.72, r, 1.03),
            shellPt(ox * 1.1, 0.92, 0.34, r, 1.05),
            shellPt(ox * 0.9, 0.88, -0.44, r, 1.03),
          ],
          0.028,
          hairMat,
        ),
      );
    });
    // Subtle forehead S-curl hugging brow
    head.add(
      createHairLock(
        [
          shellPt(0.08, 0.68, 0.74, r, 1.03),
          shellPt(-0.04, 0.52, 0.86, r, 1.03),
          shellPt(0.1, 0.42, 0.9, r, 1.02),
        ],
        0.018,
        hairMat,
      ),
    );
  } else if (spec.hasHat === 'none') {
    // Natural swept front fringe hugging forehead
    [-0.3, -0.08, 0.14, 0.34].forEach((ox) => {
      head.add(
        createHairLock(
          [
            shellPt(ox - 0.15, 0.82, 0.52, r, 1.03),
            shellPt(ox, 0.72, 0.68, r, 1.03),
            shellPt(ox + 0.16, 0.56, 0.8, r, 1.02),
          ],
          0.022,
          hairMat,
        ),
      );
    });
  } else {
    // Hat characters: neat forehead hair tufts peeking right below hat brim
    [-0.3, -0.1, 0.1, 0.3].forEach((ox) => {
      head.add(
        createHairLock(
          [
            shellPt(ox, 0.6, 0.76, r, 1.02),
            shellPt(ox + 0.08, 0.44, 0.88, r, 1.02),
          ],
          0.019,
          hairMat,
        ),
      );
    });
  }
}

export function buildHumanHead(spec: HumanFaceSpec, rig: RigHandles, torsoH: number): THREE.Group {
  const head = new THREE.Group();
  head.position.set(0, torsoH * 0.5 + 0.22, 0);

  const skinColor = spec.skinColor;
  const shadowColor = shiftHexColor(skinColor, 0.84);
  const skinMat = makePBR({ color: skinColor, roughness: 0.56 });

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.088, 0.18, 16),
    skinMat,
  );
  neck.position.set(0, -0.16, -0.01);
  neck.rotation.x = 0.08;
  head.add(neck);

  const headRadius = spec.isStickman ? 0.23 : 0.215;

  if (spec.isRobot) {
    const chassisMat = makePBR({ color: '#94a3b8', roughness: 0.28, metalness: 0.72 });
    const darkMat = makePBR({ color: '#1e293b', roughness: 0.4, metalness: 0.4 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });

    const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.32), chassisMat);
    head.add(cranium);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.04), darkMat);
    visor.position.set(0, 0.03, 0.16);
    head.add(visor);

    [-1, 1].forEach((side) => {
      const optic = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14), glowMat);
      optic.rotation.x = Math.PI / 2;
      optic.position.set(side * 0.075, 0.03, 0.175);
      head.add(optic);

      const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14), darkMat);
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(side * 0.195, 0, 0);
      head.add(earPod);
    });

    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.09, 0.155);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.025), glowMat);
    jawPivot.add(grille);
    head.add(jawPivot);
    rig.jaw = jawPivot;

    const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.15, 8), darkMat);
    antennaStem.position.set(0, 0.24, 0);
    const antennaBulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), glowMat);
    antennaBulb.position.set(0, 0.32, 0);
    head.add(antennaStem, antennaBulb);
    return head;
  }

  if (spec.isAlien) {
    const alienMat = makePBR({ color: skinColor, roughness: 0.42, metalness: 0.08 });
    const skull = new THREE.Mesh(new THREE.SphereGeometry(headRadius * 1.06, 26, 20), alienMat);
    skull.scale.set(0.95, 1.18, 1.02);
    head.add(skull);

    // Large glossy dark almond eyes
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 16, 14),
        makeGlossy('#0f172a', 0.06, 0.25),
      );
      eye.scale.set(0.85, 1.35, 0.55);
      eye.position.set(side * 0.076, 0.01, headRadius * 0.86);
      eye.rotation.set(-0.08, side * 0.22, -side * 0.26);
      head.add(eye);

      const glint = new THREE.Mesh(
        new THREE.SphereGeometry(0.01, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      glint.position.set(side * 0.085, 0.035, headRadius * 0.99);
      head.add(glint);

      // Springy antenna
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.16, 8), alienMat);
      stalk.position.set(side * 0.08, headRadius * 1.35, -0.02);
      stalk.rotation.z = -side * 0.28;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 10, 8),
        new THREE.MeshStandardMaterial({
          color: '#fef08a',
          emissive: '#facc15',
          emissiveIntensity: 0.7,
          roughness: 0.25,
        }),
      );
      bulb.position.set(side * 0.12, headRadius * 1.66, -0.02);
      head.add(stalk, bulb);
    });

    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.095, headRadius * 0.88);
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.006, 8, 14, Math.PI),
      makePBR({ color: '#064e3b', roughness: 0.5 }),
    );
    smile.rotation.z = Math.PI;
    jawPivot.add(smile);
    head.add(jawPivot);
    rig.jaw = jawPivot;
    return head;
  }

  if (spec.isStickman) {
    const skull = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 24, 18), skinMat);
    head.add(skull);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), skinMat);
    nose.position.set(0, -0.008, headRadius * 0.98);
    head.add(nose);

    [-1, 1].forEach((s) => {
      const side = s as -1 | 1;
      const { eyeGroup, upperLidPivot } = createHumanEye(side, spec.eyeColor, skinColor, false);
      eyeGroup.position.set(side * 0.072, 0.028, headRadius * 0.87);
      eyeGroup.rotation.y = side * 0.14;
      head.add(eyeGroup);
      rig.eyelids?.push(upperLidPivot);
    });

    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.062, headRadius * 0.92);
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.009, 8, 16, Math.PI),
      makePBR({ color: '#1e293b', roughness: 0.45 }),
    );
    smile.rotation.z = Math.PI;
    jawPivot.add(smile);
    head.add(jawPivot);
    rig.jaw = jawPivot;
    return head;
  }

  // 1. Unified Sculpted Head Mesh (smooth cranium + tapered jaw + recessed orbital sockets!)
  const headMesh = new THREE.Mesh(createSculptedHeadGeometry(headRadius), skinMat);
  head.add(headMesh);

  // Subtle warm cheek blush blended flush onto cheekbones
  const cheekMat = makePBR({
    color: new THREE.Color(skinColor).lerp(new THREE.Color('#e88479'), 0.2).getHex(),
    roughness: 0.62,
  });
  [-1, 1].forEach((side) => {
    const cx = side * 0.088;
    const cy = -0.022;
    const cz = evaluateSculptedFaceZ(cx, cy, headRadius) - 0.012;
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), cheekMat);
    cheek.scale.set(1.15, 0.75, 0.45);
    cheek.position.set(cx, cy, cz);
    head.add(cheek);
  });

  // 2. Sculpted Nose anchored directly into the exact face surface
  const noseRootZ = evaluateSculptedFaceZ(0, 0.01, headRadius);
  const noseLowZ = evaluateSculptedFaceZ(0, -0.022, headRadius);
  const noseGroup = new THREE.Group();
  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.044, 4, 8), skinMat);
  bridge.position.set(0, 0.006, noseRootZ - 0.002);
  bridge.rotation.x = -0.32;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), skinMat);
  noseTip.scale.set(1.02, 0.86, 1.05);
  noseTip.position.set(0, -0.018, noseLowZ + 0.015);
  noseGroup.add(bridge, noseTip);

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), skinMat);
    wing.position.set(side * 0.012, -0.022, noseLowZ + 0.006);
    const nostril = new THREE.Mesh(
      new THREE.SphereGeometry(0.0042, 6, 6),
      makePBR({ color: shiftHexColor(skinColor, 0.52), roughness: 0.8 }),
    );
    nostril.position.set(side * 0.009, -0.027, noseLowZ + 0.009);
    noseGroup.add(wing, nostril);
  });
  head.add(noseGroup);

  // 3. Detailed Human Eyes seated INSIDE the sculpted orbital sockets + surface-hugging Eyebrows
  const browMat = makePBR({ color: spec.hairColor, roughness: 0.75 });
  const hasLashes = Boolean(spec.isFemale);
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const ex = side * 0.068;
    const ey = 0.024;
    const ez = evaluateSculptedFaceZ(ex, ey, headRadius);

    const { eyeGroup, upperLidPivot } = createHumanEye(side, spec.eyeColor, skinColor, hasLashes);
    eyeGroup.position.set(ex, ey, ez - 0.01);
    eyeGroup.rotation.y = side * 0.16;
    head.add(eyeGroup);
    rig.eyelids?.push(upperLidPivot);

    const by = 0.064;
    const bPts: THREE.Vector3[] = [-0.024, 0, 0.026].map((dx, idx) => {
      const px = ex + side * dx;
      const py = by + (idx === 1 ? (spec.isFemale ? 0.008 : 0.004) : idx === 2 ? -0.003 : 0);
      const pz = evaluateSculptedFaceZ(px, py, headRadius) + 0.001;
      return new THREE.Vector3(px - ex, py - by, pz - evaluateSculptedFaceZ(ex, by, headRadius));
    });
    const browThickness =
      (spec.isElder || spec.hasBeard) && !spec.isFemale ? 0.0085 : spec.isFemale ? 0.0045 : 0.0065;
    const browMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bPts), 10, browThickness, 6, false),
      browMat,
    );
    const browPivot = new THREE.Group();
    browPivot.position.set(ex, by, evaluateSculptedFaceZ(ex, by, headRadius));
    browPivot.add(browMesh);
    head.add(browPivot);
    rig.eyebrows?.push(browPivot);
  });

  if (spec.hasEyepatch) {
    const patchZ = evaluateSculptedFaceZ(-0.068, 0.024, headRadius) + 0.013;
    const patch = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 12, 10),
      makePBR({ color: '#18181b', roughness: 0.55 }),
    );
    patch.scale.set(1.05, 0.9, 0.35);
    patch.position.set(-0.068, 0.024, patchZ);
    patch.rotation.y = -0.18;
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(headRadius * 1.01, 0.005, 6, 20),
      makePBR({ color: '#18181b', roughness: 0.7 }),
    );
    strap.rotation.set(Math.PI / 2 - 0.12, 0.25, 0);
    strap.position.y = 0.028;
    head.add(patch, strap);
  }

  // 4. Flush, Natural Curved Mouth & Lips projected directly onto the lower face surface
  const lipMat = makePBR({ color: spec.lipColor, roughness: 0.42 });
  const mouthY = -0.072;
  const mouthCenterZ = evaluateSculptedFaceZ(0, mouthY, headRadius);

  const cavity = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 8),
    makePBR({ color: '#4c111d', roughness: 0.85 }),
  );
  cavity.scale.set(1.25, 0.35, 0.35);
  cavity.position.set(0, mouthY - 0.002, mouthCenterZ - 0.008);
  head.add(cavity);

  const upperLipPts = [-0.036, -0.016, 0, 0.016, 0.036].map((lx, idx) => {
    const dy = idx === 2 ? 0.001 : idx === 1 || idx === 3 ? 0.0045 : 0.003;
    const lz = evaluateSculptedFaceZ(lx, mouthY + dy, headRadius) + 0.0015;
    return new THREE.Vector3(lx, mouthY + dy, lz);
  });
  const upperLipMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(upperLipPts), 14, 0.0055, 8, false),
    lipMat,
  );
  head.add(upperLipMesh);

  const seamPts = [-0.038, -0.018, 0, 0.018, 0.038].map((lx, idx) => {
    const dy = idx === 0 || idx === 4 ? 0.002 : -0.002;
    const lz = evaluateSculptedFaceZ(lx, mouthY + dy, headRadius) + 0.001;
    return new THREE.Vector3(lx, mouthY + dy, lz);
  });
  const smileLine = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 12, 0.0022, 6, false),
    makePBR({ color: '#5c262d', roughness: 0.7 }),
  );
  head.add(smileLine);

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, mouthY - 0.003, mouthCenterZ - 0.018);
  const lowerLipPts = [-0.03, -0.014, 0, 0.014, 0.03].map((lx, idx) => {
    const dy = idx === 0 || idx === 4 ? 0.001 : -0.0045;
    const lz = evaluateSculptedFaceZ(lx, mouthY + dy, headRadius) + 0.0015;
    return new THREE.Vector3(lx, dy, lz - (mouthCenterZ - 0.018));
  });
  const lowerLipMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lowerLipPts), 12, 0.0062, 8, false),
    lipMat,
  );
  jawPivot.add(lowerLipMesh);
  head.add(jawPivot);
  rig.jaw = jawPivot;

  // 5. Detailed Human Ears seated cleanly against temples
  [-1, 1].forEach((s) => {
    const side = s as -1 | 1;
    const ear = createHumanEar(side, skinColor, shadowColor);
    ear.position.set(side * headRadius * HEAD_SX * 0.96, 0.006, -0.015);
    head.add(ear);
  });

  if (spec.isElder && !spec.isFemale) {
    [-1, 1].forEach((side) => {
      const mPts: [number, number, number][] = [0, 0.022, 0.044].map((dx, idx) => {
        const mx = side * dx;
        const my = mouthY + 0.016 - idx * 0.006;
        const mz = evaluateSculptedFaceZ(mx, my, headRadius) + 0.004;
        return [mx, my, mz];
      });
      head.add(createHairLock(mPts, 0.011, browMat));
    });
  }

  if (spec.hasBeard) {
    const beardMat = makePBR({ color: spec.hairColor, roughness: 0.78 });
    const beardLen = spec.id === 'wizard' ? 0.28 : 0.14;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.11, beardLen, 12), beardMat);
    beard.rotation.x = Math.PI;
    beard.scale.set(0.95, 1, 0.55);
    beard.position.set(0, -0.14 - beardLen * 0.25, headRadius * 0.65);
    head.add(beard);
  }

  // 6. Snug, Multi-Layered Hairstyles (skip bulky fringe inside closed helmets)
  if (spec.hasHat !== 'astronaut' && spec.hasHat !== 'knight' && spec.hasHat !== 'ninja') {
    buildHumanHairstyle(head, spec, headRadius);
  }

  // 7. Snug Glasses resting on Nose Bridge + Temple Arms to Ears
  if (spec.hasGlasses) {
    const frameMat = makeGlossy('#1e293b', 0.22, 0.65);
    const lensMat = makeGlossy('#e0f2fe', 0.05, 0.1);
    lensMat.transparent = true;
    lensMat.opacity = 0.2;

    const eyeZ = evaluateSculptedFaceZ(0.068, 0.024, headRadius) + 0.014;
    [-1, 1].forEach((s) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0045, 8, 18), frameMat);
      ring.position.set(s * 0.068, 0.024, eyeZ);
      ring.rotation.y = s * 0.14;
      head.add(ring);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.039, 16), lensMat);
      lens.position.set(s * 0.068, 0.024, eyeZ - 0.002);
      lens.rotation.y = s * 0.14;
      head.add(lens);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.17, 6), frameMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(s * 0.112, 0.028, eyeZ - 0.088);
      head.add(arm);
    });

    const bridgeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.044, 6), frameMat);
    bridgeBar.rotation.z = Math.PI / 2;
    bridgeBar.position.set(0, 0.028, eyeZ + 0.002);
    head.add(bridgeBar);
  }

  // 8. Hats & Helmets fitted cleanly to head crown
  if (spec.hasHat === 'explorer' || spec.hasHat === 'farmer') {
    const hatColor = spec.hasHat === 'farmer' ? '#eab308' : '#d6b382';
    const bandColor = spec.hasHat === 'farmer' ? '#dc2626' : '#5c3c24';
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.37, 0.026, 22),
      makePBR({ color: hatColor, roughness: 0.85 }),
    );
    brim.position.y = headRadius * 0.72;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.21, 0.15, 20),
      makePBR({ color: hatColor, roughness: 0.85 }),
    );
    crown.position.y = headRadius * 0.72 + 0.085;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.204, 0.21, 0.03, 20),
      makePBR({ color: bandColor, roughness: 0.65 }),
    );
    band.position.y = headRadius * 0.72 + 0.028;
    head.add(brim, crown, band);
  } else if (spec.hasHat === 'cap') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      makePBR({ color: '#facc15', roughness: 0.62 }),
    );
    cap.scale.set(HEAD_SX, HEAD_SY, HEAD_SZ);
    cap.position.y = 0.015;
    const button = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 8),
      makePBR({ color: '#ca8a04', roughness: 0.55 }),
    );
    button.position.y = headRadius * HEAD_SY * 1.06 + 0.015;
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.15, 0.02, 16, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      makePBR({ color: '#eab308', roughness: 0.6 }),
    );
    visor.scale.set(1.1, 1, 1.35);
    visor.position.set(0, 0.035, headRadius * 0.68);
    head.add(cap, button, visor);
  } else if (spec.hasHat === 'wizard') {
    const hatMat = makePBR({ color: '#312e81', roughness: 0.65 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.39, 0.024, 24), hatMat);
    brim.position.y = headRadius * 0.68;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.48, 22), hatMat);
    cone.position.set(0, headRadius * 0.68 + 0.24, -0.02);
    cone.rotation.x = -0.14;
    const goldBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.198, 0.212, 0.04, 20),
      makeGlossy('#facc15', 0.25, 0.45),
    );
    goldBand.position.y = headRadius * 0.68 + 0.035;
    head.add(brim, cone, goldBand);
  } else if (spec.hasHat === 'pirate') {
    const bandana = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.04, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      makePBR({ color: '#dc2626', roughness: 0.72 }),
    );
    bandana.scale.set(HEAD_SX, HEAD_SY, HEAD_SZ);
    bandana.position.y = 0.01;
    const tricornMat = makePBR({ color: '#1c1917', roughness: 0.7 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.032, 3), tricornMat);
    brim.position.y = headRadius * 0.78;
    brim.rotation.y = Math.PI;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 18), tricornMat);
    crown.position.y = headRadius * 0.78 + 0.06;
    const goldEmblem = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 10, 8),
      makeGlossy('#facc15', 0.2, 0.6),
    );
    goldEmblem.scale.set(1, 1, 0.4);
    goldEmblem.position.set(0, headRadius * 0.92, 0.19);
    head.add(bandana, brim, crown, goldEmblem);
  } else if (spec.hasHat === 'astronaut') {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.035, 10, 22),
      makeGlossy('#ef4444', 0.3, 0.2),
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.14;
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.285, 24, 18), domeMat);
    dome.position.set(0, 0.01, 0.01);
    head.add(collar, dome);
  } else if (spec.hasHat === 'knight') {
    const steelMat = makeGlossy('#cbd5e1', 0.22, 0.78);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.12, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.72),
      steelMat,
    );
    helm.scale.set(HEAD_SX * 1.05, HEAD_SY * 1.05, HEAD_SZ * 1.05);
    helm.rotation.x = -0.25;
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.23, 0.09, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      steelMat,
    );
    visor.position.set(0, 0.09, 0.02);
    visor.rotation.x = -0.28;
    const plume = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 10),
      makePBR({ color: '#dc2626', roughness: 0.65 }),
    );
    plume.scale.set(0.48, 1.35, 2.6);
    plume.position.set(0, headRadius * 1.32, -0.02);
    head.add(helm, visor, plume);
  } else if (spec.hasHat === 'ninja') {
    const cowlMat = makePBR({ color: '#18181b', roughness: 0.72 });
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.05, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      cowlMat,
    );
    hood.scale.set(HEAD_SX, HEAD_SY, HEAD_SZ);
    hood.rotation.x = -0.18;
    const mask = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.04, 20, 14, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.48),
      cowlMat,
    );
    mask.scale.set(HEAD_SX, HEAD_SY, HEAD_SZ);
    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(headRadius * 1.03, 0.018, 8, 22),
      makePBR({ color: '#dc2626', roughness: 0.6 }),
    );
    headband.rotation.x = Math.PI / 2;
    headband.position.y = 0.075;
    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.22, 0.012),
      makePBR({ color: '#dc2626', roughness: 0.6 }),
    );
    tail.position.set(0.04, -0.02, -headRadius * 1.05);
    tail.rotation.set(0.35, 0, 0.25);
    head.add(hood, mask, headband, tail);
  }

  return head;
}
