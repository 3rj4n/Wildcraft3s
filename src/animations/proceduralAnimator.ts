import * as THREE from 'three';
import { HandRigHandles, RigHandles } from '../assets/rigHelpers';
import { AnimationPreset, Keyframe, SceneObjectData, Vec3 } from '../types/studio';

function lerpVal(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerpVal(a[0], b[0], t), lerpVal(a[1], b[1], t), lerpVal(a[2], b[2], t)];
}

export function evaluateObjectKeyframes(
  obj: SceneObjectData,
  time: number,
): {
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  animation: AnimationPreset;
} {
  const kfs = [...obj.keyframes].sort((a, b) => a.time - b.time);
  if (kfs.length === 0) {
    return {
      position: obj.position,
      rotation: obj.rotation,
      scale: obj.scale,
      animation: obj.animation,
    };
  }

  let prev: Keyframe | null = null;
  let next: Keyframe | null = null;
  for (const kf of kfs) {
    if (kf.time <= time) prev = kf;
    if (kf.time > time && !next) next = kf;
  }

  const basePos = prev?.position ?? obj.position;
  const baseRot = prev?.rotation ?? obj.rotation;
  const baseScale = prev?.scale ?? obj.scale;
  const anim = prev?.animation ?? obj.animation;

  if (!prev || !next) {
    return {
      position: next?.position && !prev ? obj.position : basePos,
      rotation: next?.rotation && !prev ? obj.rotation : baseRot,
      scale: next?.scale && !prev ? obj.scale : baseScale,
      animation: anim,
    };
  }

  const span = Math.max(0.0001, next.time - prev.time);
  const rawT = THREE.MathUtils.clamp((time - prev.time) / span, 0, 1);
  const t = rawT * rawT * (3 - 2 * rawT);

  return {
    position: prev.position && next.position ? lerpVec3(prev.position, next.position, t) : basePos,
    rotation: prev.rotation && next.rotation ? lerpVec3(prev.rotation, next.rotation, t) : baseRot,
    scale: prev.scale && next.scale ? lerpVec3(prev.scale, next.scale, t) : baseScale,
    animation: anim,
  };
}

export function evaluateCameraKeyframes(
  keyframes: Keyframe[],
  time: number,
): { position?: Vec3; target?: Vec3 } {
  const kfs = [...keyframes].filter((k) => k.cameraPosition).sort((a, b) => a.time - b.time);
  if (kfs.length === 0) return {};

  let prev: Keyframe | null = null;
  let next: Keyframe | null = null;
  for (const kf of kfs) {
    if (kf.time <= time) prev = kf;
    if (kf.time > time && !next) next = kf;
  }
  if (!prev) return { position: next?.cameraPosition, target: next?.cameraTarget };
  if (!next) return { position: prev.cameraPosition, target: prev.cameraTarget };

  const span = Math.max(0.0001, next.time - prev.time);
  const rawT = THREE.MathUtils.clamp((time - prev.time) / span, 0, 1);
  const t = rawT * rawT * (3 - 2 * rawT);

  return {
    position:
      prev.cameraPosition && next.cameraPosition
        ? lerpVec3(prev.cameraPosition, next.cameraPosition, t)
        : prev.cameraPosition,
    target:
      prev.cameraTarget && next.cameraTarget
        ? lerpVec3(prev.cameraTarget, next.cameraTarget, t)
        : prev.cameraTarget,
  };
}

function getBaseRot(obj: THREE.Object3D): { x: number; y: number; z: number } {
  if (typeof obj.userData.baseRotX !== 'number') {
    obj.userData.baseRotX = obj.rotation.x;
    obj.userData.baseRotY = obj.rotation.y;
    obj.userData.baseRotZ = obj.rotation.z;
  }
  return {
    x: obj.userData.baseRotX as number,
    y: obj.userData.baseRotY as number,
    z: obj.userData.baseRotZ as number,
  };
}

function animateHandPose(
  hand: HandRigHandles,
  curls: [number, number, number, number],
  thumbCurl: number,
  spreadMul: number,
  wristX: number,
  wristZ: number,
  damp: number,
) {
  hand.wristPivot.rotation.x = THREE.MathUtils.lerp(hand.wristPivot.rotation.x, wristX, damp);
  hand.wristPivot.rotation.z = THREE.MathUtils.lerp(hand.wristPivot.rotation.z, wristZ, damp);

  hand.fingers.forEach((f, idx) => {
    const c = curls[idx] ?? curls[0];
    f.proxPivot.rotation.x = THREE.MathUtils.lerp(f.proxPivot.rotation.x, -c, damp);
    f.distPivot.rotation.x = THREE.MathUtils.lerp(f.distPivot.rotation.x, -c * 1.15, damp);
    f.proxPivot.rotation.z = THREE.MathUtils.lerp(
      f.proxPivot.rotation.z,
      f.baseSpreadZ * spreadMul,
      damp,
    );
  });

  hand.thumb.proxPivot.rotation.x = THREE.MathUtils.lerp(
    hand.thumb.proxPivot.rotation.x,
    -thumbCurl * 0.65,
    damp,
  );
  hand.thumb.proxPivot.rotation.z = THREE.MathUtils.lerp(
    hand.thumb.proxPivot.rotation.z,
    hand.side * (0.42 - thumbCurl * 0.45),
    damp,
  );
  hand.thumb.distPivot.rotation.x = THREE.MathUtils.lerp(
    hand.thumb.distPivot.rotation.x,
    -(0.25 + thumbCurl * 0.85),
    damp,
  );
}

export function applyProceduralAnimation(
  meshGroup: THREE.Group,
  data: SceneObjectData,
  time: number,
  dt: number,
  activeAnimOverride?: AnimationPreset,
) {
  const rig = meshGroup.userData.rig as RigHandles | undefined;
  if (!rig) return;

  const inWindow =
    time >= data.animationStart && (data.animationEnd <= 0 || time <= data.animationEnd);
  const anim: AnimationPreset = inWindow
    ? activeAnimOverride ?? data.animation
    : 'idle';

  const t = time * (data.animationSpeed || 1);
  const dampFactor = 1 - Math.exp(-11 * Math.max(0.016, dt));

  const smoothRotX = (obj: THREE.Object3D | undefined, target: number) => {
    if (!obj) return;
    obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, target, dampFactor);
  };
  const smoothRotY = (obj: THREE.Object3D | undefined, target: number) => {
    if (!obj) return;
    obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, target, dampFactor);
  };
  const smoothRotZ = (obj: THREE.Object3D | undefined, target: number) => {
    if (!obj) return;
    obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, target, dampFactor);
  };

  let bodyYOffset = 0;

  // 1. Trunk animation (Elephant)
  if (rig.trunk && rig.trunk.length > 0) {
    rig.trunk.forEach((seg, i) => {
      const targetX =
        anim === 'eat' || anim === 'drink'
          ? 0.25 + Math.sin(t * 2.5 + i * 0.4) * 0.18
          : -0.28 + Math.sin(t * 2.2 + i * 0.55) * 0.26;
      const targetZ = Math.cos(t * 1.4 + i * 0.4) * 0.14;
      smoothRotX(seg, targetX);
      smoothRotZ(seg, targetZ);
    });
  }

  // 2. Ears flapping / twitching
  if (rig.ears && rig.ears.length > 0) {
    rig.ears.forEach((ear, idx) => {
      const base = getBaseRot(ear);
      const side = idx === 0 ? -1 : 1;
      const flap = Math.sin(t * 2.8) * 0.14 * side;
      smoothRotY(ear, base.y + flap);
    });
  }

  // 3. 2-Segment Wings flapping (Birds, Fish fins, Butterfly)
  if (rig.wings && rig.wings.length > 0) {
    const isButterfly = data.assetId === 'butterfly';
    const isFish = data.assetId === 'fish';
    const wingElbows = rig.wingElbows ?? [];

    rig.wings.forEach((wing, idx) => {
      const side = idx === 0 ? -1 : 1;
      const wElbow = wingElbows[idx];
      if (isFish) {
        smoothRotY(wing, Math.sin(t * 6 + idx) * 0.25);
      } else if (anim === 'fly' || anim === 'flap' || anim === 'takeoff') {
        const freq = isButterfly ? 12 : 6.8;
        const amp = isButterfly ? 0.85 : 0.68;
        smoothRotZ(wing, Math.sin(t * freq) * amp * side);
        if (wElbow) {
          smoothRotZ(wElbow, Math.sin(t * freq - 0.7) * 0.52 * side);
        }
      } else if (anim === 'land') {
        smoothRotZ(wing, 0.35 * side + Math.sin(t * 4) * 0.2 * side);
        if (wElbow) smoothRotZ(wElbow, -0.25 * side);
      } else {
        // Folded natural resting wing posture
        smoothRotZ(wing, -0.32 * side + Math.sin(t * 1.5) * 0.04 * side);
        if (wElbow) smoothRotZ(wElbow, -0.35 * side);
      }
    });
    if ((anim === 'fly' || anim === 'takeoff') && !isFish) {
      bodyYOffset += Math.sin(t * (isButterfly ? 5 : 3)) * 0.18;
    }
  }

  // 4. Snake segments slither
  if (rig.segments && rig.segments.length > 0) {
    const speed = anim === 'walk' || anim === 'run' ? 5 : 1.5;
    rig.segments.forEach((seg, i) => {
      seg.position.x = Math.sin(t * speed - i * 0.65) * 0.16;
    });
  }

  // 5. Legs, Knees, Ankles, Arms, Elbows, Wrists & Articulated Hands
  const legCount = rig.legs?.length ?? 0;

  // 5A. Quadrupeds (Mammals & Reptiles)
  if (legCount === 4 && rig.legs) {
    const [fl, fr, bl, br] = rig.legs;
    const knees = rig.knees ?? [];
    const ankles = rig.ankles ?? [];
    const baseLegs = rig.legs.map(getBaseRot);
    const baseKnees = knees.map(getBaseRot);
    const baseAnkles = ankles.map(getBaseRot);

    if (rig.legKind === 'reptile') {
      // Sprawling Crocodile / Turtle gait using hip yaw sweep & elbow/knee outward flex
      if (anim === 'walk' || anim === 'run' || anim === 'turn') {
        const freq = anim === 'run' ? 6.5 : 3.6;
        const pL = Math.sin(t * freq);
        const pR = Math.sin(t * freq + Math.PI);
        smoothRotY(fl, pL * 0.42);
        smoothRotY(br, pL * 0.42);
        smoothRotY(fr, pR * 0.42);
        smoothRotY(bl, pR * 0.42);

        smoothRotZ(fl, baseLegs[0].z - Math.max(0, pL) * 0.25);
        smoothRotZ(fr, baseLegs[1].z + Math.max(0, pR) * 0.25);
        smoothRotZ(bl, baseLegs[2].z - Math.max(0, pR) * 0.25);
        smoothRotZ(br, baseLegs[3].z + Math.max(0, pL) * 0.25);

        if (knees.length === 4) {
          smoothRotZ(knees[0], baseKnees[0].z + Math.max(0, pL) * 0.28);
          smoothRotZ(knees[1], baseKnees[1].z - Math.max(0, pR) * 0.28);
          smoothRotZ(knees[2], baseKnees[2].z + Math.max(0, pR) * 0.28);
          smoothRotZ(knees[3], baseKnees[3].z - Math.max(0, pL) * 0.28);
        }
        bodyYOffset += Math.abs(Math.sin(t * freq)) * 0.015;
      } else {
        rig.legs.forEach((l, i) => {
          smoothRotX(l, baseLegs[i].x);
          smoothRotY(l, baseLegs[i].y);
          smoothRotZ(l, baseLegs[i].z);
        });
        knees.forEach((k, i) => {
          smoothRotX(k, baseKnees[i].x);
          smoothRotZ(k, baseKnees[i].z);
        });
        ankles.forEach((a, i) => {
          smoothRotX(a, baseAnkles[i].x);
          smoothRotZ(a, baseAnkles[i].z);
        });
      }
    } else if (anim === 'walk' || anim === 'run' || anim === 'turn') {
      const isRun = anim === 'run';
      const freq = isRun ? 8.6 : 4.8;
      const amp = isRun ? 0.62 : 0.42;

      // Diagonal quadruped trot/gallop phase
      const pFL = Math.sin(t * freq);
      const pFR = Math.sin(t * freq + Math.PI);
      const pBL = isRun ? Math.sin(t * freq + 0.35) : pFR;
      const pBR = isRun ? Math.sin(t * freq + Math.PI + 0.35) : pFL;

      // Positive sin => swing leg FORWARD (hip.rotation.x < 0)
      smoothRotX(fl, baseLegs[0].x - pFL * amp);
      smoothRotX(fr, baseLegs[1].x - pFR * amp);
      smoothRotX(bl, baseLegs[2].x - pBL * amp);
      smoothRotX(br, baseLegs[3].x - pBR * amp);

      // Front elbows/carpus bend backward (+) during lift/forward swing; hind knees flex cleanly
      if (knees.length === 4) {
        const liftFL = Math.max(0, Math.sin(t * freq - 0.35));
        const liftFR = Math.max(0, Math.sin(t * freq + Math.PI - 0.35));
        const liftBL = Math.max(0, Math.sin(t * freq + (isRun ? 0.0 : Math.PI - 0.35)));
        const liftBR = Math.max(0, Math.sin(t * freq + (isRun ? Math.PI : -0.35)));

        smoothRotX(knees[0], baseKnees[0].x + liftFL * (isRun ? 0.92 : 0.68));
        smoothRotX(knees[1], baseKnees[1].x + liftFR * (isRun ? 0.92 : 0.68));
        smoothRotX(knees[2], baseKnees[2].x + liftBL * (isRun ? 0.72 : 0.48));
        smoothRotX(knees[3], baseKnees[3].x + liftBR * (isRun ? 0.72 : 0.48));
      }

      // Ankle / fetlock articulation so paws & hooves flex naturally off ground
      if (ankles.length === 4) {
        smoothRotX(ankles[0], baseAnkles[0].x + Math.max(0, pFL) * 0.38);
        smoothRotX(ankles[1], baseAnkles[1].x + Math.max(0, pFR) * 0.38);
        smoothRotX(ankles[2], baseAnkles[2].x - Math.max(0, pBL) * 0.32);
        smoothRotX(ankles[3], baseAnkles[3].x - Math.max(0, pBR) * 0.32);
      }

      bodyYOffset += Math.abs(Math.sin(t * freq)) * (isRun ? 0.085 : 0.032);
    } else if (anim === 'jump') {
      const jumpPhase = Math.max(0, Math.sin(t * 3.2));
      bodyYOffset += jumpPhase * 0.65;
      smoothRotX(fl, baseLegs[0].x - 0.48 * jumpPhase);
      smoothRotX(fr, baseLegs[1].x - 0.48 * jumpPhase);
      smoothRotX(bl, baseLegs[2].x + 0.46 * jumpPhase);
      smoothRotX(br, baseLegs[3].x + 0.46 * jumpPhase);
      if (knees.length === 4) {
        smoothRotX(knees[0], baseKnees[0].x + 0.75 * jumpPhase);
        smoothRotX(knees[1], baseKnees[1].x + 0.75 * jumpPhase);
        smoothRotX(knees[2], baseKnees[2].x + 0.55 * jumpPhase);
        smoothRotX(knees[3], baseKnees[3].x + 0.55 * jumpPhase);
      }
      if (ankles.length === 4) {
        ankles.forEach((a, i) => smoothRotX(a, baseAnkles[i].x + 0.25 * jumpPhase));
      }
    } else if (anim === 'fly' || anim === 'flap' || anim === 'takeoff') {
      // Winged quadruped (Dragon) sweeps legs back smoothly during flight
      bodyYOffset += 0.25 + Math.sin(t * 3.0) * 0.12;
      smoothRotX(fl, baseLegs[0].x + 0.55);
      smoothRotX(fr, baseLegs[1].x + 0.55);
      smoothRotX(bl, baseLegs[2].x + 0.72);
      smoothRotX(br, baseLegs[3].x + 0.72);
      knees.forEach((k, i) => smoothRotX(k, baseKnees[i].x + 0.45));
    } else if (anim === 'sleep') {
      bodyYOffset = -0.18;
      // Tuck all 4 limbs naturally under resting torso
      smoothRotX(fl, -0.95);
      smoothRotX(fr, -0.95);
      smoothRotX(bl, -1.05);
      smoothRotX(br, -1.05);
      if (knees.length === 4) {
        knees.forEach((k) => smoothRotX(k, 1.38));
      }
      if (ankles.length === 4) {
        ankles.forEach((a) => smoothRotX(a, -0.35));
      }
    } else {
      // Natural idle stance with subtle weight-shift breathing in knees
      const breathe = Math.sin(t * 2.2);
      rig.legs.forEach((l, i) => smoothRotX(l, baseLegs[i].x + breathe * 0.015));
      knees.forEach((k, i) => smoothRotX(k, baseKnees[i].x - breathe * 0.02));
      ankles.forEach((a, i) => smoothRotX(a, baseAnkles[i].x + breathe * 0.005));
      bodyYOffset += breathe * 0.012;
    }
  }

  // 5B. Bipeds (Humans, Monkey, Birds)
  if (legCount === 2 && rig.legs) {
    const [lLeg, rLeg] = rig.legs;
    const [lKnee, rKnee] = rig.knees ?? [];
    const [lAnkle, rAnkle] = rig.ankles ?? [];
    const [lArm, rArm] = rig.arms ?? [];
    const [lElbow, rElbow] = rig.elbows ?? [];
    const [lWrist, rWrist] = rig.wrists ?? [];
    const [lHand, rHand] = rig.hands ?? [];

    const baseLLeg = getBaseRot(lLeg);
    const baseRLeg = getBaseRot(rLeg);
    const baseLKnee = lKnee ? getBaseRot(lKnee) : { x: 0, y: 0, z: 0 };
    const baseRKnee = rKnee ? getBaseRot(rKnee) : { x: 0, y: 0, z: 0 };
    const baseLAnkle = lAnkle ? getBaseRot(lAnkle) : { x: 0, y: 0, z: 0 };
    const baseRAnkle = rAnkle ? getBaseRot(rAnkle) : { x: 0, y: 0, z: 0 };
    const baseLArm = lArm ? getBaseRot(lArm) : { x: 0, y: 0, z: 0 };
    const baseRArm = rArm ? getBaseRot(rArm) : { x: 0, y: 0, z: 0 };
    const baseLElbow = lElbow ? getBaseRot(lElbow) : { x: 0, y: 0, z: 0 };
    const baseRElbow = rElbow ? getBaseRot(rElbow) : { x: 0, y: 0, z: 0 };
    const isDinoBiped = rig.legKind === 'dino_biped';

    if (anim === 'walk' || anim === 'run') {
      const isRun = anim === 'run';
      const freq = isRun ? 8.6 : 4.8;
      const amp = isRun ? 0.72 : 0.46;
      const lPhase = Math.sin(t * freq); // > 0 => Left Leg swings FORWARD (hip.x < 0)
      const rPhase = -lPhase;

      smoothRotX(lLeg, baseLLeg.x - lPhase * amp);
      smoothRotX(rLeg, baseRLeg.x - rPhase * amp);

      // Authentic knee flexion during forward leg swing + push-off
      const lKneeLift = Math.max(0, Math.sin(t * freq - 0.55));
      const rKneeLift = Math.max(0, Math.sin(t * freq + Math.PI - 0.55));
      const kneeAmp = isRun ? 1.15 : 0.72;

      if (rig.legKind === 'bird') {
        smoothRotX(lKnee, baseLKnee.x - lKneeLift * 0.45);
        smoothRotX(rKnee, baseRKnee.x - rKneeLift * 0.45);
      } else {
        smoothRotX(lKnee, baseLKnee.x + lKneeLift * kneeAmp);
        smoothRotX(rKnee, baseRKnee.x + rKneeLift * kneeAmp);
      }

      // Ankle dorsiflexion on heel-strike / lift, plantarflexion on toe-off
      smoothRotX(lAnkle, baseLAnkle.x - lPhase * 0.24);
      smoothRotX(rAnkle, baseRAnkle.x - rPhase * 0.24);

      if (isDinoBiped) {
        smoothRotX(lArm, baseLArm.x + lPhase * 0.18);
        smoothRotX(rArm, baseRArm.x + rPhase * 0.18);
        smoothRotZ(lArm, baseLArm.z);
        smoothRotZ(rArm, baseRArm.z);
        smoothRotX(lElbow, baseLElbow.x - Math.abs(lPhase) * 0.16);
        smoothRotX(rElbow, baseRElbow.x - Math.abs(rPhase) * 0.16);
      } else {
        // Opposing arms swing + visible elbow flexion
        smoothRotX(lArm, lPhase * (isRun ? 0.85 : 0.44));
        smoothRotX(rArm, rPhase * (isRun ? 0.85 : 0.44));
        smoothRotY(lArm, 0);
        smoothRotY(rArm, 0);
        smoothRotZ(lArm, -0.1);
        smoothRotZ(rArm, 0.1);

        if (isRun) {
          smoothRotX(lElbow, -1.25 - Math.max(0, -lPhase) * 0.28);
          smoothRotX(rElbow, -1.25 - Math.max(0, -rPhase) * 0.28);
          smoothRotZ(lElbow, 0);
          smoothRotZ(rElbow, 0);
        } else {
          smoothRotX(lElbow, -0.26 - Math.max(0, -lPhase) * 0.42);
          smoothRotX(rElbow, -0.26 - Math.max(0, -rPhase) * 0.42);
          smoothRotZ(lElbow, 0);
          smoothRotZ(rElbow, 0);
        }
      }

      // Hands: relaxed cupped curl when walking, energetic closed fists when running
      if (lHand) {
        if (isRun) {
          animateHandPose(lHand, [1.24, 1.3, 1.35, 1.38], 0.95, 0.5, 0.08, 0, dampFactor);
        } else {
          animateHandPose(lHand, [0.52, 0.62, 0.72, 0.8], 0.45, 0.85, lPhase * 0.12, 0, dampFactor);
        }
      }
      if (rHand) {
        if (isRun) {
          animateHandPose(rHand, [1.24, 1.3, 1.35, 1.38], 0.95, 0.5, 0.08, 0, dampFactor);
        } else {
          animateHandPose(rHand, [0.52, 0.62, 0.72, 0.8], 0.45, 0.85, rPhase * 0.12, 0, dampFactor);
        }
      }

      bodyYOffset += Math.abs(lPhase) * (isRun ? 0.075 : 0.045);
    } else if (anim === 'jump') {
      const j = Math.max(0, Math.sin(t * 3.5));
      bodyYOffset += j * 0.7;
      smoothRotX(lLeg, baseLLeg.x - 0.42 * j);
      smoothRotX(rLeg, baseRLeg.x + 0.35 * j);
      smoothRotX(lKnee, baseLKnee.x + 0.75 * j);
      smoothRotX(rKnee, baseRKnee.x + 0.58 * j);
      smoothRotX(lAnkle, baseLAnkle.x + 0.3 * j);
      smoothRotX(rAnkle, baseRAnkle.x + 0.3 * j);

      smoothRotZ(lArm, -0.85 * j - 0.1);
      smoothRotZ(rArm, 0.85 * j + 0.1);
      smoothRotX(lArm, -0.35 * j);
      smoothRotX(rArm, -0.35 * j);
      smoothRotX(lElbow, -0.25 - 0.65 * j);
      smoothRotX(rElbow, -0.25 - 0.65 * j);
      smoothRotZ(lElbow, 0);
      smoothRotZ(rElbow, 0);

      if (lHand) animateHandPose(lHand, [1.2, 1.25, 1.3, 1.35], 0.88, 0.6, 0, 0, dampFactor);
      if (rHand) animateHandPose(rHand, [1.2, 1.25, 1.3, 1.35], 0.88, 0.6, 0, 0, dampFactor);
    } else if (anim === 'wave') {
      smoothRotX(lLeg, baseLLeg.x);
      smoothRotX(rLeg, baseRLeg.x);
      smoothRotX(lKnee, baseLKnee.x);
      smoothRotX(rKnee, baseRKnee.x);
      smoothRotX(lAnkle, baseLAnkle.x);
      smoothRotX(rAnkle, baseRAnkle.x);

      // Left arm stays comfortably at side with curved fingers
      smoothRotX(lArm, 0.04);
      smoothRotZ(lArm, -0.12);
      smoothRotX(lElbow, -0.32);
      smoothRotZ(lElbow, 0);

      // Right arm raises, elbow bends inward & hinges back-and-forth while waving!
      const waveOsc = Math.sin(t * 7);
      smoothRotZ(rArm, 2.05);
      smoothRotX(rArm, -0.38);
      smoothRotX(rElbow, -0.78);
      smoothRotZ(rElbow, -0.35 + waveOsc * 0.42);
      smoothRotY(rArm, 0.25);

      if (lHand) {
        animateHandPose(lHand, [0.45, 0.55, 0.65, 0.72], 0.4, 0.85, 0, 0, dampFactor);
      }
      if (rHand) {
        // Waving hand opens fingers wide with natural slight spread + wrist follow-through
        const wiggle = Math.sin(t * 7 - 0.5);
        animateHandPose(
          rHand,
          [0.08 + wiggle * 0.04, 0.06, 0.08 - wiggle * 0.04, 0.14],
          0.08,
          1.6,
          0.18,
          wiggle * 0.28,
          dampFactor,
        );
      }
      smoothRotY(rWrist, Math.sin(t * 7) * 0.12);
    } else if (anim === 'talk') {
      smoothRotX(lLeg, baseLLeg.x);
      smoothRotX(rLeg, baseRLeg.x);
      smoothRotX(lKnee, baseLKnee.x);
      smoothRotX(rKnee, baseRKnee.x);
      smoothRotX(lAnkle, baseLAnkle.x);
      smoothRotX(rAnkle, baseRAnkle.x);

      smoothRotX(lArm, -0.35 + Math.sin(t * 4) * 0.2);
      smoothRotX(rArm, -0.45 + Math.cos(t * 4.5) * 0.22);
      smoothRotZ(lArm, -0.16);
      smoothRotZ(rArm, 0.16);
      smoothRotY(rArm, 0);
      smoothRotX(lElbow, -0.75 + Math.sin(t * 4.2) * 0.25);
      smoothRotX(rElbow, -0.85 + Math.cos(t * 4.8) * 0.25);
      smoothRotZ(lElbow, 0.18);
      smoothRotZ(rElbow, -0.18);

      const gL = 0.22 + 0.36 * (0.5 + 0.5 * Math.sin(t * 4.5));
      const gR = 0.22 + 0.36 * (0.5 + 0.5 * Math.cos(t * 5.0));
      if (lHand) {
        animateHandPose(
          lHand,
          [gL * 0.7, gL * 0.85, gL, gL * 1.15],
          0.25,
          1.25,
          Math.sin(t * 4.5) * 0.18,
          0.15,
          dampFactor,
        );
      }
      if (rHand) {
        animateHandPose(
          rHand,
          [gR * 0.7, gR * 0.85, gR, gR * 1.15],
          0.25,
          1.25,
          Math.cos(t * 5.0) * 0.18,
          -0.15,
          dampFactor,
        );
      }
    } else if (anim === 'dance') {
      const beat = Math.sin(t * 5.2);
      const bounce = Math.abs(beat);
      bodyYOffset += bounce * 0.12 - 0.06;

      smoothRotX(lLeg, baseLLeg.x - bounce * 0.25 + beat * 0.18);
      smoothRotX(rLeg, baseRLeg.x - bounce * 0.25 - beat * 0.18);
      smoothRotX(lKnee, baseLKnee.x + 0.22 + bounce * 0.38);
      smoothRotX(rKnee, baseRKnee.x + 0.22 + bounce * 0.38);
      smoothRotX(lAnkle, baseLAnkle.x - bounce * 0.15);
      smoothRotX(rAnkle, baseRAnkle.x - bounce * 0.15);

      smoothRotZ(lArm, -1.25 + beat * 0.45);
      smoothRotZ(rArm, 1.25 + beat * 0.45);
      smoothRotX(lArm, -0.25);
      smoothRotX(rArm, -0.25);
      smoothRotY(rArm, 0);
      smoothRotX(lElbow, -0.65 - beat * 0.32);
      smoothRotX(rElbow, -0.65 + beat * 0.32);
      smoothRotZ(lElbow, 0);
      smoothRotZ(rElbow, 0);

      const dCurl = 0.45 + 0.55 * bounce;
      if (lHand) {
        animateHandPose(
          lHand,
          [dCurl * 0.8, dCurl, dCurl * 1.1, dCurl * 1.15],
          0.55,
          1.1,
          beat * 0.22,
          0.2,
          dampFactor,
        );
      }
      if (rHand) {
        animateHandPose(
          rHand,
          [dCurl * 0.8, dCurl, dCurl * 1.1, dCurl * 1.15],
          0.55,
          1.1,
          -beat * 0.22,
          -0.2,
          dampFactor,
        );
      }
    } else if (anim === 'sit') {
      bodyYOffset = -0.34;
      smoothRotX(lLeg, -1.42);
      smoothRotX(rLeg, -1.42);
      smoothRotX(lKnee, 1.48);
      smoothRotX(rKnee, 1.48);
      smoothRotX(lAnkle, -0.06);
      smoothRotX(rAnkle, -0.06);

      smoothRotX(lArm, -0.25);
      smoothRotX(rArm, -0.25);
      smoothRotZ(lArm, -0.14);
      smoothRotZ(rArm, 0.14);
      smoothRotY(rArm, 0);
      smoothRotX(lElbow, -0.86);
      smoothRotX(rElbow, -0.86);
      smoothRotZ(lElbow, 0);
      smoothRotZ(rElbow, 0);

      if (lHand) animateHandPose(lHand, [0.55, 0.65, 0.74, 0.82], 0.42, 0.9, 0.14, 0, dampFactor);
      if (rHand) animateHandPose(rHand, [0.55, 0.65, 0.74, 0.82], 0.42, 0.9, 0.14, 0, dampFactor);
    } else if (anim === 'fly' || anim === 'flap' || anim === 'takeoff') {
      if (rig.legKind === 'bird') {
        smoothRotX(lLeg, 0.68);
        smoothRotX(rLeg, 0.68);
        smoothRotX(lKnee, -0.95);
        smoothRotX(rKnee, -0.95);
        smoothRotX(lAnkle, 0.45);
        smoothRotX(rAnkle, 0.45);
      } else {
        bodyYOffset += 0.45 + Math.sin(t * 2.6) * 0.12;
        smoothRotX(lArm, -2.85);
        smoothRotX(rArm, -0.35);
        smoothRotY(lArm, 0);
        smoothRotY(rArm, 0);
        smoothRotZ(lArm, -0.08);
        smoothRotZ(rArm, 0.12);
        smoothRotX(lElbow, -0.15);
        smoothRotX(rElbow, -0.58);
        smoothRotZ(lElbow, 0);
        smoothRotZ(rElbow, 0);
        smoothRotX(lLeg, 0.18);
        smoothRotX(rLeg, 0.32);
        smoothRotX(lKnee, 0.22);
        smoothRotX(rKnee, 0.35);

        if (lHand) animateHandPose(lHand, [1.28, 1.32, 1.36, 1.4], 0.95, 0.5, 0, 0, dampFactor);
        if (rHand) animateHandPose(rHand, [1.28, 1.32, 1.36, 1.4], 0.95, 0.5, 0, 0, dampFactor);
      }
    } else {
      // Natural idle stance: soft elbows, soft knees, relaxed curved fingers (never stiff!)
      const breathe = Math.sin(t * 1.8);
      smoothRotX(lLeg, baseLLeg.x + breathe * 0.01);
      smoothRotX(rLeg, baseRLeg.x - breathe * 0.01);
      smoothRotX(lKnee, baseLKnee.x);
      smoothRotX(rKnee, baseRKnee.x);
      smoothRotX(lAnkle, baseLAnkle.x);
      smoothRotX(rAnkle, baseRAnkle.x);

      if (isDinoBiped) {
        smoothRotX(lArm, baseLArm.x + breathe * 0.06);
        smoothRotX(rArm, baseRArm.x - breathe * 0.06);
        smoothRotZ(lArm, baseLArm.z);
        smoothRotZ(rArm, baseRArm.z);
        smoothRotX(lElbow, baseLElbow.x + breathe * 0.05);
        smoothRotX(rElbow, baseRElbow.x - breathe * 0.05);
      } else {
        smoothRotX(lArm, breathe * 0.05);
        smoothRotX(rArm, -breathe * 0.05);
        smoothRotZ(lArm, -0.11 - breathe * 0.02);
        smoothRotZ(rArm, 0.11 + breathe * 0.02);
        smoothRotY(rArm, 0);

        // Clear natural human elbow bend at idle
        smoothRotX(lElbow, -0.28 + Math.sin(t * 1.8 + 0.4) * 0.04);
        smoothRotX(rElbow, -0.28 - Math.sin(t * 1.8 + 0.4) * 0.04);
        smoothRotZ(lElbow, 0);
        smoothRotZ(rElbow, 0);
        smoothRotY(lWrist, 0);
        smoothRotY(rWrist, 0);
      }

      const fWave = Math.sin(t * 2.1) * 0.06;
      if (lHand) {
        animateHandPose(
          lHand,
          [0.36 + fWave, 0.46 + fWave, 0.58 + fWave, 0.68 + fWave],
          0.36,
          0.9,
          0.04,
          0,
          dampFactor,
        );
      }
      if (rHand) {
        animateHandPose(
          rHand,
          [0.36 - fWave, 0.46 - fWave, 0.58 - fWave, 0.68 - fWave],
          0.36,
          0.9,
          0.04,
          0,
          dampFactor,
        );
      }
      bodyYOffset += breathe * 0.012;
    }
  }

  // 6. Neck & Head motion
  if (rig.neck) {
    if (typeof rig.neck.userData.baseRotX !== 'number') {
      rig.neck.userData.baseRotX = rig.neck.rotation.x;
    }
    const baseNeckX = rig.neck.userData.baseRotX as number;
    if (anim === 'eat' || anim === 'drink') {
      const nod =
        data.assetId === 'giraffe'
          ? baseNeckX + 0.5 + Math.sin(t * 2.5) * 0.2
          : baseNeckX + 0.65 + Math.sin(t * 3) * 0.15;
      smoothRotX(rig.neck, nod);
    } else {
      smoothRotX(rig.neck, baseNeckX + Math.sin(t * 1.8) * 0.04);
    }
  }

  if (rig.head) {
    const baseHead = getBaseRot(rig.head);
    if (anim === 'look_around') {
      smoothRotY(rig.head, baseHead.y + Math.sin(t * 1.8) * 0.65);
      smoothRotX(rig.head, baseHead.x + Math.sin(t * 0.9) * 0.14);
    } else if (anim === 'eat' || anim === 'drink') {
      smoothRotX(rig.head, baseHead.x + 0.32 + Math.sin(t * 5) * 0.18);
      smoothRotY(rig.head, baseHead.y + Math.sin(t * 2.2) * 0.16);
    } else if (anim === 'talk') {
      smoothRotX(rig.head, baseHead.x + Math.sin(t * 6) * 0.1);
      smoothRotY(rig.head, baseHead.y + Math.sin(t * 2.4) * 0.18);
    } else if (anim === 'sleep') {
      smoothRotX(rig.head, baseHead.x + 0.45);
      smoothRotY(rig.head, baseHead.y + 0.25);
    } else {
      smoothRotY(rig.head, baseHead.y + Math.sin(t * 1.2) * 0.12);
      smoothRotX(rig.head, baseHead.x + Math.sin(t * 2.1) * 0.05);
    }
  }

  // 6B. Human Facial Animation (Natural Blinking, Eyebrows & Talking Mouth)
  if (rig.eyelids && rig.eyelids.length > 0) {
    const idOffset = (data.id?.charCodeAt(0) ?? 0) * 0.37;
    const blinkCycle = (time + idOffset) % 3.8;
    const blinkAmount = blinkCycle < 0.16 ? Math.sin((blinkCycle / 0.16) * Math.PI) : 0;
    const targetLidX = anim === 'sleep' ? 0.55 : -0.32 + blinkAmount * 0.85;
    rig.eyelids.forEach((lid) => {
      lid.rotation.x = THREE.MathUtils.lerp(lid.rotation.x, targetLidX, Math.min(1, dampFactor * 2.2));
    });
  }

  if (rig.eyebrows && rig.eyebrows.length > 0) {
    rig.eyebrows.forEach((brow, idx) => {
      if (typeof brow.userData.baseY !== 'number') {
        brow.userData.baseY = brow.position.y;
      }
      const baseY = brow.userData.baseY as number;
      let offsetY = 0;
      let tiltZ = 0;
      const side = idx === 0 ? -1 : 1;
      if (anim === 'talk') {
        offsetY = 0.006 + Math.max(0, Math.sin(t * 4.5)) * 0.008;
        tiltZ = side * 0.06;
      } else if (anim === 'wave' || anim === 'dance' || anim === 'jump') {
        offsetY = 0.009;
        tiltZ = side * 0.08;
      } else if (anim === 'run' || anim === 'fly') {
        offsetY = -0.005;
        tiltZ = -side * 0.12;
      }
      brow.position.y = THREE.MathUtils.lerp(brow.position.y, baseY + offsetY, dampFactor);
      smoothRotZ(brow, tiltZ);
    });
  }

  if (rig.jaw) {
    let targetJawX = 0;
    if (rig.legKind === 'human') {
      if (anim === 'talk') {
        targetJawX = 0.06 + Math.abs(Math.sin(t * 7.5) * Math.cos(t * 3.1)) * 0.34;
      } else if (anim === 'wave' || anim === 'dance' || anim === 'jump') {
        targetJawX = 0.12;
      }
    } else {
      if (anim === 'eat' || anim === 'drink') {
        targetJawX = 0.18 + Math.abs(Math.sin(t * 5.2)) * 0.28;
      } else if (anim === 'run' || anim === 'jump' || anim === 'fly') {
        targetJawX = 0.16 + Math.max(0, Math.sin(t * 3.2)) * 0.22;
      } else if (anim === 'idle' || anim === 'look_around') {
        targetJawX = 0.04 + Math.max(0, Math.sin(t * 1.6)) * 0.06;
      }
    }
    smoothRotX(rig.jaw, targetJawX);
  }

  // 7. Tail wagging / swishing
  if (rig.tail) {
    const tailFreq = data.assetId === 'dog' ? 8 : data.assetId === 'fish' ? 7 : 3;
    smoothRotY(rig.tail, Math.sin(t * tailFreq) * 0.38);
  }

  // 8. Cape flutter
  if (rig.cape) {
    smoothRotX(rig.cape, 0.28 + Math.sin(t * 6) * 0.18);
  }

  // 9. Foliage wind sway
  if (rig.foliage && rig.foliage.length > 0 && anim === 'wind_sway') {
    rig.foliage.forEach((f, idx) => {
      smoothRotZ(f, Math.sin(t * 1.6 + idx * 0.7) * 0.05);
      smoothRotX(f, Math.cos(t * 1.3 + idx * 0.5) * 0.035);
    });
  }

  // 10. Water flow UV scroll
  if (rig.waterMeshes && rig.waterMeshes.length > 0 && anim === 'water_flow') {
    rig.waterMeshes.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.map.offset.y = -(t * 0.35) % 1;
      }
    });
  }

  // 11. Fire / volcano flicker
  if (rig.flameMeshes && rig.flameMeshes.length > 0 && anim === 'fire_flicker') {
    rig.flameMeshes.forEach((fl, i) => {
      const s = 0.85 + Math.sin(t * 9 + i * 2.1) * 0.28;
      fl.scale.set(1, s, 1);
      fl.rotation.y = t * 2 + i;
    });
  }

  // 12. Wheels spin
  if (rig.wheels && rig.wheels.length > 0 && anim === 'drive') {
    rig.wheels.forEach((w) => {
      w.rotation.x += dt * 4.5 * (data.animationSpeed || 1);
    });
  }

  // 13. Planets, galaxies & black hole axial rotation + orbital moons/solar system
  if (anim !== 'none') {
    if (rig.spinMeshes && rig.spinMeshes.length > 0) {
      rig.spinMeshes.forEach((item) => {
        const axis = item.axis ?? 'y';
        item.mesh.rotation[axis] = t * item.speed;
      });
    }
    if (rig.orbiters && rig.orbiters.length > 0) {
      rig.orbiters.forEach((orb, idx) => {
        orb.pivot.rotation.y = idx * 1.15 + t * orb.speed;
      });
    }
    if (data.assetId === 'rocket' && (anim === 'fly' || anim === 'takeoff')) {
      bodyYOffset += 0.35 + Math.sin(t * 3.5) * 0.14;
    }
  }

  // Apply gentle vertical bob on rig.body — since limbs/neck/tail are children of body,
  // every part moves together seamlessly with zero disconnection!
  if (rig.body) {
    if (typeof rig.body.userData.baseY !== 'number') {
      rig.body.userData.baseY = rig.body.position.y;
    }
    rig.body.position.y = THREE.MathUtils.lerp(
      rig.body.position.y,
      (rig.body.userData.baseY as number) + bodyYOffset,
      dampFactor,
    );
  }
}
