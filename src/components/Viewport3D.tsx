import React, { useEffect, useRef } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Grid,
  Maximize2,
  Minimize2,
  Move,
  RotateCw,
  Scaling,
} from 'lucide-react';
import { SceneEngine } from '../engine/SceneEngine';
import { useStudioStore } from '../store/useStudioStore';
import { CameraMode } from '../types/studio';

interface Viewport3DProps {
  engineRef: React.MutableRefObject<SceneEngine | null>;
}

const CAMERA_MODES: { id: CameraMode; label: string }[] = [
  { id: 'perspective_orbit', label: 'Orbit' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'orthographic', label: 'Ortho' },
  { id: 'follow', label: 'Follow' },
  { id: 'fixed', label: 'Fixed' },
];

export const Viewport3D: React.FC<Viewport3DProps> = ({ engineRef }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const scenes = useStudioStore((s) => s.scenes);
  const activeSceneId = useStudioStore((s) => s.activeSceneId);
  const selectedObjectId = useStudioStore((s) => s.selectedObjectId);
  const transformMode = useStudioStore((s) => s.transformMode);
  const showGrid = useStudioStore((s) => s.showGrid);
  const cinemaMode = useStudioStore((s) => s.cinemaMode);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const loop = useStudioStore((s) => s.loop);
  const currentTime = useStudioStore((s) => s.currentTime);

  const selectObject = useStudioStore((s) => s.selectObject);
  const updateObject = useStudioStore((s) => s.updateObject);
  const setCurrentTime = useStudioStore((s) => s.setCurrentTime);
  const updateCamera = useStudioStore((s) => s.updateCamera);
  const setTransformMode = useStudioStore((s) => s.setTransformMode);
  const toggleGrid = useStudioStore((s) => s.toggleGrid);
  const toggleCinemaMode = useStudioStore((s) => s.toggleCinemaMode);
  const setCameraMode = useStudioStore((s) => s.setCameraMode);
  const addAssetToScene = useStudioStore((s) => s.addAssetToScene);

  const activeScene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];

  // Mount WebGLRenderer once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new SceneEngine(el, {
      onSelect: (id) => selectObject(id),
      onTransformEnd: (id, position, rotation, scale) => {
        updateObject(id, { position, rotation, scale }, true);
      },
      onTimeTick: (t) => {
        setCurrentTime(t);
      },
      onCameraSync: (position, target) => {
        updateCamera({ position, target });
      },
    });
    engineRef.current = engine;

    const ro = new ResizeObserver(() => engine.handleResize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [engineRef, selectObject, updateObject, setCurrentTime, updateCamera]);

  // Sync Zustand state into Three.js engine
  useEffect(() => {
    engineRef.current?.syncScene(
      activeScene,
      selectedObjectId,
      transformMode,
      showGrid,
      isPlaying,
      loop,
      currentTime,
    );
  }, [
    engineRef,
    activeScene,
    selectedObjectId,
    transformMode,
    showGrid,
    isPlaying,
    loop,
    currentTime,
  ]);

  // Keyboard shortcuts for TransformControls (G/R/S) and Delete
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'g' || e.key === 'G') setTransformMode('translate');
      else if (e.key === 'r' || e.key === 'R') setTransformMode('rotate');
      else if (e.key === 's' || e.key === 'S') setTransformMode('scale');
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        const sel = useStudioStore.getState().selectedObjectId;
        if (sel) useStudioStore.getState().deleteObject(sel);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setTransformMode]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const assetId = e.dataTransfer.getData('application/x-wildcraft-asset');
    if (!assetId || !engineRef.current) return;
    const pos = engineRef.current.projectScreenToGround(e.clientX, e.clientY);
    addAssetToScene(assetId, pos);
  };

  return (
    <div
      className="relative flex-1 bg-[#0b0d12] overflow-hidden"
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={handleDrop}
    >
      {/* Dedicated WebGL container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Top-Left Transform & Grid Controls (solid surface, zero backdrop-blur) */}
      <div className="absolute top-3 left-3 flex items-center gap-1 bg-[#13161d]/95 border border-[#252a36] rounded-md p-1 z-10">
        <button
          onClick={() => setTransformMode('translate')}
          title="Move (G)"
          className={`p-1.5 rounded text-xs flex items-center gap-1 ${
            transformMode === 'translate'
              ? 'bg-amber-500 text-slate-950 font-semibold'
              : 'text-slate-300 hover:bg-[#1e2330]'
          }`}
        >
          <Move className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Move</span>
        </button>
        <button
          onClick={() => setTransformMode('rotate')}
          title="Rotate (R)"
          className={`p-1.5 rounded text-xs flex items-center gap-1 ${
            transformMode === 'rotate'
              ? 'bg-amber-500 text-slate-950 font-semibold'
              : 'text-slate-300 hover:bg-[#1e2330]'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Rotate</span>
        </button>
        <button
          onClick={() => setTransformMode('scale')}
          title="Scale (S)"
          className={`p-1.5 rounded text-xs flex items-center gap-1 ${
            transformMode === 'scale'
              ? 'bg-amber-500 text-slate-950 font-semibold'
              : 'text-slate-300 hover:bg-[#1e2330]'
          }`}
        >
          <Scaling className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Scale</span>
        </button>
        <div className="w-px h-4 bg-[#252a36] mx-0.5" />
        <button
          onClick={toggleGrid}
          title="Toggle Grid"
          className={`p-1.5 rounded text-xs ${
            showGrid ? 'text-amber-300 bg-[#1e2330]' : 'text-slate-400 hover:bg-[#1e2330]'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Top-Right Camera Mode & Quick Angle Switcher */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-[#13161d]/95 border border-[#252a36] rounded-md p-1 z-10">
        <Camera className="w-3.5 h-3.5 text-slate-400 ml-1" />
        {CAMERA_MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setCameraMode(m.id)}
            className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap ${
              activeScene.camera.mode === m.id
                ? 'bg-[#252b3b] text-amber-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {m.label}
          </button>
        ))}
        <div className="w-px h-4 bg-[#252a36]" />
        {(['iso', 'front', 'side', 'top'] as const).map((view) => (
          <button
            key={view}
            onClick={() => engineRef.current?.setCameraPresetView(view)}
            className="px-1.5 py-1 rounded text-[11px] uppercase text-slate-400 hover:text-white hover:bg-[#1e2330]"
          >
            {view}
          </button>
        ))}
        <button
          onClick={toggleCinemaMode}
          title={cinemaMode ? 'Show Editor Panels' : 'Cinema / Zen Viewport'}
          className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-[#1e2330]"
        >
          {cinemaMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Subtle Bottom-Right Viewport Info */}
      <div className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded bg-[#13161d]/90 border border-[#252a36] text-[11px] text-slate-400 flex items-center gap-2 pointer-events-none">
        <span>Drag & drop assets onto ground</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono-num">
          {activeScene.objects.length} objects · {currentTime.toFixed(1)}s
        </span>
      </div>

      {cinemaMode && (
        <button
          onClick={toggleCinemaMode}
          className="absolute bottom-3 left-3 px-3 py-1.5 rounded bg-[#13161d] border border-[#252a36] text-xs text-slate-200 flex items-center gap-1.5 hover:bg-[#1e2330] z-10"
        >
          {cinemaMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          Exit Cinema View
        </button>
      )}
    </div>
  );
};
