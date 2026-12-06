import React, { useEffect, useRef, useState } from 'react';
import { AssetSidebar } from './components/AssetSidebar';
import { McpModal } from './components/McpModal';
import { PropertiesSidebar } from './components/PropertiesSidebar';
import { TimelineEditor } from './components/TimelineEditor';
import { TopToolbar } from './components/TopToolbar';
import { Viewport3D } from './components/Viewport3D';
import { SceneEngine } from './engine/SceneEngine';
import { CanvasVideoRecorder, triggerDownload } from './exporters/exportUtils';
import { useStudioStore } from './store/useStudioStore';
import {
  AnimationPreset,
  CameraSettings,
  EnvironmentPresetId,
  Keyframe,
  LightingPresetId,
  SceneObjectData,
} from './types/studio';

export default function App() {
  const engineRef = useRef<SceneEngine | null>(null);
  const recorderRef = useRef<CanvasVideoRecorder | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const suppressSyncUntilRef = useRef<number>(0);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const {
    cinemaMode,
    selectedObjectId,
    isRecording,
    scenes,
    activeSceneId,
    addAssetToScene,
    addImportedAsset,
    updateObject,
    deleteObject,
    clearObjects,
    upsertObjectKeyframe,
    upsertCameraKeyframe,
    updateCamera,
    setSceneDuration,
    setCurrentTime,
    setCinemaMode,
    applyEnvironmentPreset,
    setLightingPreset,
    setRecording,
    setPlaying,
    loadFromLocalStorage,
  } = useStudioStore();

  const activeScene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];

  const notify = (msg: string) => {
    setStatusNote(msg);
    setTimeout(() => {
      setStatusNote((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Load saved project if present
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  // Sync active scene to MCP server whenever objects/environment/lighting change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Date.now() < suppressSyncUntilRef.current) return;
      fetch('/api/scene/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activeScene),
      }).catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [activeScene]);

  // Subscribe to real-time MCP tool commands via SSE so external MCP calls (e.g. Claude) update & render the 3D scene live
  useEffect(() => {
    const es = new EventSource('/api/mcp/events');
    es.addEventListener('mcp_command', async (ev) => {
      try {
        const cmd = JSON.parse((ev as MessageEvent).data);
        suppressSyncUntilRef.current = Date.now() + 500;
        if (cmd.type === 'spawn_asset' && cmd.object) {
          const obj = cmd.object as SceneObjectData;
          addAssetToScene(obj.assetId, obj.position, obj);
          notify(`MCP spawned ${obj.name}`);
        } else if (cmd.type === 'update_object' && cmd.objectId) {
          updateObject(cmd.objectId, cmd.patch, true);
          notify('MCP updated object');
        } else if (cmd.type === 'delete_object' && cmd.objectId) {
          deleteObject(cmd.objectId);
          notify('MCP removed object');
        } else if (cmd.type === 'clear_objects') {
          clearObjects();
          notify('MCP cleared scene');
        } else if (cmd.type === 'add_object_keyframe' && cmd.objectId && cmd.keyframe) {
          if (typeof cmd.duration === 'number') setSceneDuration(cmd.duration);
          upsertObjectKeyframe(cmd.objectId, cmd.keyframe as Keyframe);
          notify('MCP added keyframe');
        } else if (cmd.type === 'set_camera' && cmd.camera) {
          const cam = cmd.camera as CameraSettings;
          updateCamera(cam);
          if (cmd.snapPose && engineRef.current) {
            engineRef.current.setCameraPose(cam.position, cam.target);
          }
          if (cmd.keyframe) {
            upsertCameraKeyframe(cmd.keyframe as Keyframe);
          }
          notify('MCP updated camera');
        } else if (cmd.type === 'generate_environment' && cmd.preset) {
          applyEnvironmentPreset(cmd.preset as EnvironmentPresetId);
          if (cmd.clearObjects) clearObjects();
          if (typeof cmd.duration === 'number') setSceneDuration(cmd.duration);
          notify(`MCP generated ${cmd.preset}`);
        } else if (cmd.type === 'set_lighting' && cmd.preset) {
          setLightingPreset(cmd.preset as LightingPresetId);
          notify(`MCP set ${cmd.preset} lighting`);
        } else if (cmd.type === 'render_video' && cmd.renderId) {
          const canvas = engineRef.current?.renderer.domElement;
          if (!canvas) return;
          const durationSec = Math.max(2, Number(cmd.durationSeconds ?? 8));
          const fps = Math.max(15, Number(cmd.fps ?? 30));
          const filename = String(cmd.filename || 'wildcraft_character_video.webm');
          const prevCinema = useStudioStore.getState().cinemaMode;

          if (cmd.cinemaMode !== false) setCinemaMode(true);
          setSceneDuration(durationSec);
          setCurrentTime(0);
          engineRef.current?.setExternalTime(0);

          // Wait briefly so ResizeObserver settles after cinema mode layout change
          setTimeout(() => {
            const activeCanvas = engineRef.current?.renderer.domElement;
            if (!activeCanvas) {
              if (cmd.cinemaMode !== false) setCinemaMode(prevCinema);
              return;
            }
            setCurrentTime(0);
            engineRef.current?.setExternalTime(0);
            setPlaying(true);

            if (!recorderRef.current) recorderRef.current = new CanvasVideoRecorder();
            const started = recorderRef.current.start(activeCanvas, fps);
            if (!started) {
              if (cmd.cinemaMode !== false) setCinemaMode(prevCinema);
              notify('MediaRecorder not supported in this browser');
              return;
            }

            setRecording(true);
            notify(`MCP rendering ${durationSec}s WebM video...`);

            setTimeout(async () => {
              const blob = await recorderRef.current?.stopAndGetBlob();
              setRecording(false);
              if (cmd.cinemaMode !== false) setCinemaMode(prevCinema);
              if (blob) {
                triggerDownload(blob, filename);
                await fetch(
                  `/api/videos/${encodeURIComponent(cmd.renderId)}?filename=${encodeURIComponent(filename)}&duration=${durationSec}`,
                  {
                    method: 'POST',
                    headers: { 'Content-Type': 'video/webm' },
                    body: blob,
                  },
                ).catch(() => {});
                notify(`MCP rendered ${filename}`);
              }
            }, durationSec * 1000);
          }, cmd.cinemaMode !== false ? 160 : 30);
        }
      } catch {
        // Ignore malformed SSE messages
      }
    });
    return () => es.close();
  }, [
    addAssetToScene,
    applyEnvironmentPreset,
    clearObjects,
    deleteObject,
    setCinemaMode,
    setCurrentTime,
    setLightingPreset,
    setPlaying,
    setRecording,
    setSceneDuration,
    updateCamera,
    updateObject,
    upsertCameraKeyframe,
    upsertObjectKeyframe,
  ]);

  const handleImportModelFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf' && ext !== 'obj') {
      notify('Unsupported file. Use .glb, .gltf, or .obj');
      return;
    }
    const url = URL.createObjectURL(file);
    const id = `imp_${Date.now()}`;
    const name = file.name.replace(/\.[^.]+$/, '');
    addImportedAsset({ id, name, url, format: ext });
    addAssetToScene(id, [0, 0, 0], {
      name,
      category: 'imported',
      importedUrl: url,
      importedFormat: ext,
      animation: 'none' as AnimationPreset,
    });
    notify(`Imported ${file.name}`);
  };

  const handleToggleRecordVideo = async () => {
    const canvas = engineRef.current?.renderer.domElement;
    if (!canvas) return;
    if (!isRecording) {
      if (!recorderRef.current) recorderRef.current = new CanvasVideoRecorder();
      const started = recorderRef.current.start(canvas, 30);
      if (started) {
        setPlaying(true);
        setRecording(true);
        notify('Recording WebM animation...');
      } else {
        notify('MediaRecorder not supported in this browser');
      }
    } else {
      setRecording(false);
      await recorderRef.current?.stop(
        `${activeScene.name.toLowerCase().replace(/\s+/g, '_')}.webm`,
      );
      notify('Exported WebM video');
    }
  };

  return (
    <div className="w-screen h-screen bg-[#0e1015] text-slate-100 flex flex-col overflow-hidden">
      {!cinemaMode && (
        <TopToolbar
          onImportModelFile={handleImportModelFile}
          onExportSceneGLB={() => {
            engineRef.current?.exportSceneGLB(
              activeScene.name.toLowerCase().replace(/\s+/g, '_'),
            );
            notify('Exported scene GLB');
          }}
          onExportSelectedGLB={() => {
            if (selectedObjectId) {
              engineRef.current?.exportSelectedAssetGLB(selectedObjectId);
              notify('Exported selected asset GLB');
            }
          }}
          onToggleRecordVideo={handleToggleRecordVideo}
          statusNote={statusNote}
          onNotify={notify}
        />
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {!cinemaMode && (
          <AssetSidebar
            onSpawnAsset={(assetId) => {
              const jitter = (Math.random() - 0.5) * 4;
              addAssetToScene(assetId, [jitter, 0, (Math.random() - 0.5) * 4]);
              notify(`Added ${assetId} to scene`);
            }}
            onImportClick={() => importInputRef.current?.click()}
          />
        )}

        <Viewport3D engineRef={engineRef} />

        {!cinemaMode && (
          <PropertiesSidebar
            onExportSelectedGLB={() => {
              if (selectedObjectId) {
                engineRef.current?.exportSelectedAssetGLB(selectedObjectId);
                notify('Exported selected asset GLB');
              }
            }}
          />
        )}
      </div>

      {!cinemaMode && (
        <TimelineEditor
          onScrubTime={(t) => {
            engineRef.current?.setExternalTime(t);
          }}
        />
      )}

      <McpModal />

      <input
        ref={importInputRef}
        type="file"
        accept=".glb,.gltf,.obj"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImportModelFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
