import * as THREE from 'three';

export interface MaterialConfig {
  color: string | number;
  roughness?: number;
  metalness?: number;
  map?: THREE.Texture;
  emissive?: string | number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
  flatShading?: boolean;
}

export function makePBR(cfg: MaterialConfig): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: cfg.color,
    roughness: cfg.roughness ?? 0.62,
    metalness: cfg.metalness ?? 0.04,
    map: cfg.map ?? null,
    emissive: cfg.emissive ?? 0x000000,
    emissiveIntensity: cfg.emissiveIntensity ?? 0,
    transparent: cfg.transparent ?? false,
    opacity: cfg.opacity ?? 1,
    side: cfg.side ?? THREE.FrontSide,
    flatShading: cfg.flatShading ?? false,
  });
}

export function makeGlossy(color: string | number, roughness = 0.2, metalness = 0.1) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
}

export function makeGlass(color: string | number = 0xbbe8ff, opacity = 0.45) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity,
    clearcoat: 1,
  });
}

export function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function applyPrimaryColorTint(root: THREE.Object3D, hex: string, roughness?: number, metalness?: number) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat || !mat.isMeshStandardMaterial) return;
    if (mesh.userData.isPrimaryTint) {
      mat.color.set(hex);
    }
    if (typeof roughness === 'number' && !mesh.userData.lockMaterial) {
      mat.roughness = roughness;
    }
    if (typeof metalness === 'number' && !mesh.userData.lockMaterial) {
      mat.metalness = metalness;
    }
    mat.needsUpdate = true;
  });
}
