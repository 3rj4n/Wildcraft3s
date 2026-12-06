export type AssetCategory =
  | 'animals'
  | 'characters'
  | 'dinosaurs'
  | 'nature'
  | 'buildings'
  | 'vehicles'
  | 'space'
  | 'gaming'
  | 'props'
  | 'imported';

export type AnimationPreset =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'eat'
  | 'drink'
  | 'look_around'
  | 'sleep'
  | 'turn'
  | 'fly'
  | 'flap'
  | 'land'
  | 'takeoff'
  | 'wave'
  | 'talk'
  | 'dance'
  | 'sit'
  | 'wind_sway'
  | 'water_flow'
  | 'cloud_drift'
  | 'fire_flicker'
  | 'drive'
  | 'none';

export interface AssetDefinition {
  id: string;
  name: string;
  category: AssetCategory;
  subcategory: string;
  description: string;
  defaultColor: string;
  accentColor: string;
  animations: AnimationPreset[];
  defaultAnimation: AnimationPreset;
  defaultScale: number;
  partsCount: number;
}

export type Vec3 = [number, number, number];

export interface MaterialOverrides {
  primaryColor?: string;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  wireframe?: boolean;
}

export interface Keyframe {
  id: string;
  time: number; // in seconds
  position?: Vec3;
  rotation?: Vec3; // radians
  scale?: Vec3;
  animation?: AnimationPreset;
  cameraPosition?: Vec3;
  cameraTarget?: Vec3;
}

export interface SceneObjectData {
  id: string;
  assetId: string;
  name: string;
  category: AssetCategory;
  position: Vec3;
  rotation: Vec3; // Euler radians
  scale: Vec3;
  animation: AnimationPreset;
  animationSpeed: number;
  animationStart: number;
  animationEnd: number;
  material: MaterialOverrides;
  keyframes: Keyframe[];
  visible: boolean;
  /** Optional imported GLB/GLTF/OBJ raw data URL or blob string */
  importedUrl?: string;
  importedFormat?: 'glb' | 'gltf' | 'obj';
  /** Patrol / orbit path radius if moving in scene */
  motionMode?: 'static' | 'patrol_circle' | 'patrol_line' | 'fly_circle';
  motionRadius?: number;
}

export type EnvironmentPresetId =
  | 'wildlife_adventure'
  | 'tropical_jungle'
  | 'african_savanna'
  | 'forest'
  | 'snow_mountain'
  | 'desert'
  | 'farm'
  | 'countryside'
  | 'ocean'
  | 'island'
  | 'city'
  | 'fantasy_world'
  | 'deep_space'
  | 'rpg_arena'
  | 'roblox_obby'
  | 'minecraft_world'
  | 'voxel_sunset_valley'
  | 'interior_home'
  | 'interior_school'
  | 'interior_office'
  | 'scenic_wonders';

export type LightingPresetId = 'day' | 'sunrise' | 'sunset' | 'night';

export type CameraMode =
  | 'perspective_orbit'
  | 'orthographic'
  | 'cinematic'
  | 'follow'
  | 'fixed';

export interface LightingSettings {
  preset: LightingPresetId;
  ambientIntensity: number;
  directionalIntensity: number;
  hemisphereIntensity: number;
  pointLightIntensity: number;
  sunElevation: number;
  sunAzimuth: number;
  fogEnabled: boolean;
  fogDensity: number;
  skyColor: string;
  fogColor: string;
  shadowsEnabled: boolean;
}

export interface CameraSettings {
  mode: CameraMode;
  fov: number;
  position: Vec3;
  target: Vec3;
  followTargetId: string | null;
  autoOrbitSpeed: number;
  keyframes: Keyframe[];
}

export interface SceneData {
  id: string;
  name: string;
  environment: EnvironmentPresetId;
  duration: number; // seconds
  objects: SceneObjectData[];
  lighting: LightingSettings;
  camera: CameraSettings;
}

export interface ProjectData {
  version: string;
  name: string;
  updatedAt: string;
  activeSceneId: string;
  scenes: SceneData[];
}

export type TransformMode = 'translate' | 'rotate' | 'scale';
