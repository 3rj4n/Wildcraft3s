import { create } from 'zustand';
import { getAssetDefinition } from '../assets/catalog';
import {
  createSceneFromPreset,
  LIGHTING_PRESETS,
} from '../environments/environmentPresets';
import {
  CameraMode,
  CameraSettings,
  EnvironmentPresetId,
  Keyframe,
  LightingPresetId,
  LightingSettings,
  ProjectData,
  SceneData,
  SceneObjectData,
  TransformMode,
  Vec3,
} from '../types/studio';

export interface ImportedAssetItem {
  id: string;
  name: string;
  url: string;
  format: 'glb' | 'gltf' | 'obj';
}

interface StudioState {
  projectName: string;
  scenes: SceneData[];
  activeSceneId: string;
  selectedObjectId: string | null;
  transformMode: TransformMode;
  showGrid: boolean;
  cinemaMode: boolean;
  isPlaying: boolean;
  isRecording: boolean;
  loop: boolean;
  currentTime: number;
  importedAssets: ImportedAssetItem[];
  mcpModalOpen: boolean;

  undoStack: SceneData[][];
  redoStack: SceneData[][];

  // Computed helper
  getActiveScene: () => SceneData;

  // Project & Scene actions
  newProject: () => void;
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => boolean;
  loadProjectData: (project: ProjectData) => void;
  setProjectName: (name: string) => void;
  addScene: (name: string, preset: EnvironmentPresetId) => void;
  switchScene: (sceneId: string) => void;
  deleteScene: (sceneId: string) => void;
  applyEnvironmentPreset: (preset: EnvironmentPresetId) => void;
  setSceneDuration: (duration: number) => void;

  // History
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Object actions
  selectObject: (id: string | null) => void;
  addAssetToScene: (assetId: string, position?: Vec3, custom?: Partial<SceneObjectData>) => string;
  addImportedAsset: (item: ImportedAssetItem) => void;
  updateObject: (id: string, patch: Partial<SceneObjectData>, recordHistory?: boolean) => void;
  duplicateObject: (id: string) => void;
  deleteObject: (id: string) => void;

  // Keyframe actions
  addObjectKeyframe: (objectId: string, time?: number) => void;
  updateObjectKeyframeTime: (objectId: string, keyframeId: string, newTime: number) => void;
  deleteObjectKeyframe: (objectId: string, keyframeId: string) => void;
  addCameraKeyframe: (time?: number) => void;
  deleteCameraKeyframe: (keyframeId: string) => void;

  clearObjects: () => void;
  setCinemaMode: (cinema: boolean) => void;
  upsertObjectKeyframe: (objectId: string, kf: Keyframe) => void;
  upsertCameraKeyframe: (kf: Keyframe) => void;

  // Lighting & Camera
  setLightingPreset: (preset: LightingPresetId) => void;
  updateLighting: (patch: Partial<LightingSettings>) => void;
  setCameraMode: (mode: CameraMode) => void;
  updateCamera: (patch: Partial<CameraSettings>) => void;

  // Playback & Viewport UI
  setTransformMode: (mode: TransformMode) => void;
  toggleGrid: () => void;
  toggleCinemaMode: () => void;
  setPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  resetPlayback: () => void;
  setCurrentTime: (t: number) => void;
  stepFrame: (dir: 1 | -1) => void;
  setLoop: (loop: boolean) => void;
  setRecording: (rec: boolean) => void;
  setMcpModalOpen: (open: boolean) => void;
}

const STORAGE_KEY = 'wildcraft_3d_studio_project_v1';

const initialScene = createSceneFromPreset(
  'scene_wildlife',
  'Wildlife Adventure',
  'wildlife_adventure',
);

export const useStudioStore = create<StudioState>((set, get) => ({
  projectName: 'WildCraft Wildlife Studio',
  scenes: [initialScene],
  activeSceneId: initialScene.id,
  selectedObjectId: initialScene.objects.find((o) => o.assetId === 'lion')?.id ?? null,
  transformMode: 'translate',
  showGrid: true,
  cinemaMode: false,
  isPlaying: true,
  isRecording: false,
  loop: true,
  currentTime: 0,
  importedAssets: [],
  mcpModalOpen: false,
  undoStack: [],
  redoStack: [],

  getActiveScene: () => {
    const { scenes, activeSceneId } = get();
    return scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  },

  pushHistory: () => {
    const { scenes, undoStack } = get();
    const snapshot = JSON.parse(JSON.stringify(scenes)) as SceneData[];
    set({
      undoStack: [...undoStack.slice(-39), snapshot],
      redoStack: [],
    });
  },

  undo: () => {
    const { undoStack, redoStack, scenes } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    const currentSnap = JSON.parse(JSON.stringify(scenes)) as SceneData[];
    set({
      scenes: prev,
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, currentSnap],
    });
  },

  redo: () => {
    const { redoStack, undoStack, scenes } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    const currentSnap = JSON.parse(JSON.stringify(scenes)) as SceneData[];
    set({
      scenes: next,
      redoStack: redoStack.slice(0, -1),
      undoStack: [...undoStack, currentSnap],
    });
  },

  newProject: () => {
    const fresh = createSceneFromPreset(
      `scene_${Date.now()}`,
      'Wildlife Adventure',
      'wildlife_adventure',
    );
    set({
      projectName: 'Untitled 3D Project',
      scenes: [fresh],
      activeSceneId: fresh.id,
      selectedObjectId: null,
      currentTime: 0,
      isPlaying: true,
      undoStack: [],
      redoStack: [],
    });
  },

  saveToLocalStorage: () => {
    const state = get();
    const payload: ProjectData = {
      version: '1.0.0',
      name: state.projectName,
      updatedAt: new Date().toISOString(),
      activeSceneId: state.activeSceneId,
      scenes: state.scenes,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  },

  loadFromLocalStorage: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as ProjectData;
      if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
        get().loadProjectData(parsed);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  },

  loadProjectData: (project) => {
    set({
      projectName: project.name || 'Loaded Project',
      scenes: project.scenes,
      activeSceneId: project.activeSceneId || project.scenes[0].id,
      selectedObjectId: null,
      currentTime: 0,
      undoStack: [],
      redoStack: [],
    });
  },

  setProjectName: (name) => set({ projectName: name }),

  addScene: (name, preset) => {
    get().pushHistory();
    const s = createSceneFromPreset(`scene_${Date.now()}`, name, preset);
    set((st) => ({
      scenes: [...st.scenes, s],
      activeSceneId: s.id,
      selectedObjectId: null,
      currentTime: 0,
    }));
  },

  switchScene: (sceneId) => {
    set({ activeSceneId: sceneId, selectedObjectId: null, currentTime: 0 });
  },

  deleteScene: (sceneId) => {
    const { scenes, activeSceneId } = get();
    if (scenes.length <= 1) return;
    get().pushHistory();
    const filtered = scenes.filter((s) => s.id !== sceneId);
    set({
      scenes: filtered,
      activeSceneId: activeSceneId === sceneId ? filtered[0].id : activeSceneId,
      selectedObjectId: null,
    });
  },

  applyEnvironmentPreset: (preset) => {
    get().pushHistory();
    const generated = createSceneFromPreset(get().activeSceneId, get().getActiveScene().name, preset);
    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId
          ? {
              ...s,
              environment: preset,
              objects: generated.objects,
              lighting: generated.lighting,
            }
          : s,
      ),
      selectedObjectId: null,
      currentTime: 0,
    }));
  },

  setSceneDuration: (duration) => {
    const clamped = Math.max(2, Math.min(120, duration));
    set((st) => ({
      scenes: st.scenes.map((s) => (s.id === st.activeSceneId ? { ...s, duration: clamped } : s)),
    }));
  },

  selectObject: (id) => set({ selectedObjectId: id }),

  addAssetToScene: (assetId, position = [0, 0, 0], custom = {}) => {
    get().pushHistory();
    const def = getAssetDefinition(assetId);
    const id = custom.id ?? `obj_${assetId}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const defaultScale = def?.defaultScale ?? 1;
    const newObj: SceneObjectData = {
      id,
      assetId,
      name: custom.name ?? def?.name ?? assetId,
      category: custom.category ?? def?.category ?? 'imported',
      position: [
        Number(position[0].toFixed(2)),
        Number(position[1].toFixed(2)),
        Number(position[2].toFixed(2)),
      ],
      rotation: custom.rotation ?? [0, 0, 0],
      scale: custom.scale ?? [defaultScale, defaultScale, defaultScale],
      animation: custom.animation ?? def?.defaultAnimation ?? 'idle',
      animationSpeed: custom.animationSpeed ?? 1,
      animationStart: custom.animationStart ?? 0,
      animationEnd: custom.animationEnd ?? 0,
      material: custom.material ?? {},
      keyframes: custom.keyframes ?? [],
      visible: true,
      importedUrl: custom.importedUrl,
      importedFormat: custom.importedFormat,
      motionMode: custom.motionMode ?? 'static',
      motionRadius: custom.motionRadius ?? 0,
    };

    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId ? { ...s, objects: [...s.objects, newObj] } : s,
      ),
      selectedObjectId: id,
    }));
    return id;
  },

  addImportedAsset: (item) =>
    set((st) => ({ importedAssets: [...st.importedAssets, item] })),

  updateObject: (id, patch, recordHistory = false) => {
    if (recordHistory) get().pushHistory();
    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId
          ? {
              ...s,
              objects: s.objects.map((o) => (o.id === id ? { ...o, ...patch } : o)),
            }
          : s,
      ),
    }));
  },

  duplicateObject: (id) => {
    const scene = get().getActiveScene();
    const source = scene.objects.find((o) => o.id === id);
    if (!source) return;
    get().pushHistory();
    const copy: SceneObjectData = {
      ...JSON.parse(JSON.stringify(source)),
      id: `obj_${source.assetId}_${Date.now()}`,
      name: `${source.name} Copy`,
      position: [source.position[0] + 1.5, source.position[1], source.position[2] + 1.5],
    };
    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId ? { ...s, objects: [...s.objects, copy] } : s,
      ),
      selectedObjectId: copy.id,
    }));
  },

  deleteObject: (id) => {
    get().pushHistory();
    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId
          ? { ...s, objects: s.objects.filter((o) => o.id !== id) }
          : s,
      ),
      selectedObjectId: st.selectedObjectId === id ? null : st.selectedObjectId,
    }));
  },

  addObjectKeyframe: (objectId, time) => {
    const st = get();
    const t = Number((time ?? st.currentTime).toFixed(2));
    const scene = st.getActiveScene();
    const obj = scene.objects.find((o) => o.id === objectId);
    if (!obj) return;
    st.pushHistory();
    const kf: Keyframe = {
      id: `kf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      time: t,
      position: [...obj.position] as Vec3,
      rotation: [...obj.rotation] as Vec3,
      scale: [...obj.scale] as Vec3,
      animation: obj.animation,
    };
    const filtered = obj.keyframes.filter((k) => Math.abs(k.time - t) > 0.05);
    st.updateObject(objectId, { keyframes: [...filtered, kf] }, false);
  },

  updateObjectKeyframeTime: (objectId, keyframeId, newTime) => {
    const scene = get().getActiveScene();
    const obj = scene.objects.find((o) => o.id === objectId);
    if (!obj) return;
    const clamped = Number(Math.max(0, Math.min(scene.duration, newTime)).toFixed(2));
    get().updateObject(
      objectId,
      {
        keyframes: obj.keyframes.map((k) => (k.id === keyframeId ? { ...k, time: clamped } : k)),
      },
      false,
    );
  },

  deleteObjectKeyframe: (objectId, keyframeId) => {
    const scene = get().getActiveScene();
    const obj = scene.objects.find((o) => o.id === objectId);
    if (!obj) return;
    get().pushHistory();
    get().updateObject(
      objectId,
      { keyframes: obj.keyframes.filter((k) => k.id !== keyframeId) },
      false,
    );
  },

  addCameraKeyframe: (time) => {
    const st = get();
    const scene = st.getActiveScene();
    const t = Number((time ?? st.currentTime).toFixed(2));
    st.pushHistory();
    const kf: Keyframe = {
      id: `camkf_${Date.now()}`,
      time: t,
      cameraPosition: [...scene.camera.position] as Vec3,
      cameraTarget: [...scene.camera.target] as Vec3,
    };
    const filtered = scene.camera.keyframes.filter((k) => Math.abs(k.time - t) > 0.05);
    st.updateCamera({ keyframes: [...filtered, kf] });
  },

  deleteCameraKeyframe: (keyframeId) => {
    const st = get();
    const scene = st.getActiveScene();
    st.updateCamera({
      keyframes: scene.camera.keyframes.filter((k) => k.id !== keyframeId),
    });
  },

  setLightingPreset: (preset) => {
    const cfg = { ...LIGHTING_PRESETS[preset] };
    set((st) => ({
      scenes: st.scenes.map((s) => (s.id === st.activeSceneId ? { ...s, lighting: cfg } : s)),
    }));
  },

  updateLighting: (patch) => {
    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId ? { ...s, lighting: { ...s.lighting, ...patch } } : s,
      ),
    }));
  },

  setCameraMode: (mode) => {
    get().updateCamera({ mode });
  },

  updateCamera: (patch) => {
    set((st) => ({
      scenes: st.scenes.map((s) =>
        s.id === st.activeSceneId ? { ...s, camera: { ...s.camera, ...patch } } : s,
      ),
    }));
  },

  clearObjects: () => {
    get().pushHistory();
    set((st) => ({
      scenes: st.scenes.map((s) => (s.id === st.activeSceneId ? { ...s, objects: [] } : s)),
      selectedObjectId: null,
    }));
  },

  upsertObjectKeyframe: (objectId, kf) => {
    const st = get();
    const obj = st.getActiveScene().objects.find((o) => o.id === objectId);
    if (!obj) return;
    const filtered = obj.keyframes.filter((k) => Math.abs(k.time - kf.time) > 0.05);
    st.updateObject(objectId, { keyframes: [...filtered, kf] }, true);
  },

  upsertCameraKeyframe: (kf) => {
    const st = get();
    const scene = st.getActiveScene();
    const filtered = scene.camera.keyframes.filter((k) => Math.abs(k.time - kf.time) > 0.05);
    st.updateCamera({ keyframes: [...filtered, kf] });
  },

  setTransformMode: (mode) => set({ transformMode: mode }),
  toggleGrid: () => set((st) => ({ showGrid: !st.showGrid })),
  setCinemaMode: (cinema) => set({ cinemaMode: cinema }),
  toggleCinemaMode: () => set((st) => ({ cinemaMode: !st.cinemaMode })),
  setPlaying: (playing) => set({ isPlaying: playing }),
  togglePlay: () => set((st) => ({ isPlaying: !st.isPlaying })),
  resetPlayback: () => set({ currentTime: 0, isPlaying: false }),
  setCurrentTime: (t) => set({ currentTime: Math.max(0, t) }),
  stepFrame: (dir) => {
    const st = get();
    const scene = st.getActiveScene();
    const next = Math.max(0, Math.min(scene.duration, st.currentTime + dir * (1 / 30)));
    set({ isPlaying: false, currentTime: Number(next.toFixed(3)) });
  },
  setLoop: (loop) => set({ loop }),
  setRecording: (rec) => set({ isRecording: rec }),
  setMcpModalOpen: (open) => set({ mcpModalOpen: open }),
}));
