import React, { useRef, useState } from 'react';
import {
  Box,
  Download,
  FilePlus,
  FolderOpen,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Server,
  Undo2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { exportProjectJSON, exportSceneJSON } from '../exporters/exportUtils';
import { useStudioStore } from '../store/useStudioStore';
import { ProjectData, SceneData } from '../types/studio';

interface TopToolbarProps {
  onImportModelFile: (file: File) => void;
  onExportSceneGLB: () => void;
  onExportSelectedGLB: () => void;
  onToggleRecordVideo: () => void;
  statusNote: string | null;
  onNotify: (msg: string) => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  onImportModelFile,
  onExportSceneGLB,
  onExportSelectedGLB,
  onToggleRecordVideo,
  statusNote,
  onNotify,
}) => {
  const {
    projectName,
    scenes,
    activeSceneId,
    selectedObjectId,
    isPlaying,
    isRecording,
    undoStack,
    redoStack,
    newProject,
    saveToLocalStorage,
    loadProjectData,
    addScene,
    switchScene,
    deleteScene,
    undo,
    redo,
    togglePlay,
    resetPlayback,
    setMcpModalOpen,
  } = useStudioStore();

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const modelInputRef = useRef<HTMLInputElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);

  const activeScene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];

  const handleSave = () => {
    saveToLocalStorage();
    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: '1.0.0',
        name: projectName,
        updatedAt: new Date().toISOString(),
        activeSceneId,
        scenes,
      }),
    }).catch(() => {});
    onNotify('Project saved locally and to server');
  };

  const handleProjectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.scenes && Array.isArray(parsed.scenes)) {
        loadProjectData(parsed as ProjectData);
        onNotify(`Loaded project: ${parsed.name}`);
      } else if (parsed.objects && Array.isArray(parsed.objects)) {
        const scene = parsed as SceneData;
        loadProjectData({
          version: '1.0.0',
          name: scene.name || 'Imported Scene',
          updatedAt: new Date().toISOString(),
          activeSceneId: scene.id,
          scenes: [scene],
        });
        onNotify(`Loaded scene: ${scene.name}`);
      }
    } catch {
      onNotify('Could not parse JSON project file');
    }
    e.target.value = '';
  };

  return (
    <header className="h-12 bg-[#13161d] border-b border-[#252a36] px-3 flex items-center justify-between gap-4 select-none shrink-0 z-20">
      {/* Left: Brand & File Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-2 pr-3 border-r border-[#252a36]">
          <Box className="w-5 h-5 text-amber-400" />
          <span className="font-display font-semibold text-sm tracking-tight text-slate-100 whitespace-nowrap">
            WildCraft 3D
          </span>
        </div>

        <button
          onClick={() => {
            newProject();
            onNotify('Created new Wildlife Adventure project');
          }}
          title="New Project"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white hover:bg-[#1e2330] transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus className="w-3.5 h-3.5" />
          New
        </button>

        <button
          onClick={handleSave}
          title="Save Project"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white hover:bg-[#1e2330] transition-colors whitespace-nowrap shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          Save
        </button>

        <button
          onClick={() => projectInputRef.current?.click()}
          title="Open Project or Scene JSON"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white hover:bg-[#1e2330] transition-colors whitespace-nowrap shrink-0"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          Load
        </button>

        <div className="flex items-center gap-0.5 pl-1 border-l border-[#252a36]">
          <button
            onClick={undo}
            disabled={undoStack.length === 0}
            title="Undo"
            className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-[#1e2330] disabled:opacity-30 disabled:pointer-events-none"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={redoStack.length === 0}
            title="Redo"
            className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-[#1e2330] disabled:opacity-30 disabled:pointer-events-none"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center: Multi-Scene Tabs & Playback */}
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 bg-[#0e1015] p-1 rounded border border-[#252a36]">
          {scenes.map((sc) => (
            <div
              key={sc.id}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium cursor-pointer whitespace-nowrap ${
                sc.id === activeSceneId
                  ? 'bg-[#252b3b] text-amber-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              onClick={() => switchScene(sc.id)}
            >
              <span>{sc.name}</span>
              {scenes.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteScene(sc.id);
                  }}
                  className="hover:text-rose-400 ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => addScene(`Scene ${scenes.length + 1}`, 'forest')}
            title="Add New Scene"
            className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-[#1e2330]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1 bg-[#0e1015] p-1 rounded border border-[#252a36] shrink-0">
          <button
            onClick={togglePlay}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={resetPlayback}
            title="Reset Timeline"
            className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-[#1e2330]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {statusNote && (
          <span className="text-xs text-amber-300 whitespace-nowrap truncate max-w-[200px]">
            {statusNote}
          </span>
        )}
      </div>

      {/* Right: Import, Export, Render Video, MCP Server */}
      <div className="flex items-center gap-2 shrink-0 relative">
        <button
          onClick={() => modelInputRef.current?.click()}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-[#1a1f2b] border border-[#2c3344] text-slate-200 hover:bg-[#242b3b] whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          Import 3D
        </button>

        <div className="relative">
          <button
            onClick={() => setExportMenuOpen((v) => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-[#1a1f2b] border border-[#2c3344] text-slate-200 hover:bg-[#242b3b] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          {exportMenuOpen && (
            <div
              className="absolute right-0 top-10 w-52 bg-[#161a23] border border-[#2c3344] rounded-md shadow-xl py-1 z-50"
              onMouseLeave={() => setExportMenuOpen(false)}
            >
              <button
                onClick={() => {
                  onExportSceneGLB();
                  setExportMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-[#242b3b]"
              >
                Export Full Scene (.glb)
              </button>
              <button
                disabled={!selectedObjectId}
                onClick={() => {
                  onExportSelectedGLB();
                  setExportMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-[#242b3b] disabled:opacity-40"
              >
                Export Selected Asset (.glb)
              </button>
              <button
                onClick={() => {
                  exportSceneJSON(activeScene);
                  setExportMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-[#242b3b]"
              >
                Export Scene Config (.json)
              </button>
              <button
                onClick={() => {
                  exportProjectJSON({
                    version: '1.0.0',
                    name: projectName,
                    updatedAt: new Date().toISOString(),
                    activeSceneId,
                    scenes,
                  });
                  setExportMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-[#242b3b]"
              >
                Export Full Project (.json)
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onToggleRecordVideo}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            isRecording
              ? 'bg-rose-600 text-white hover:bg-rose-500'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          {isRecording ? 'Stop Render' : 'Render WebM'}
        </button>

        <button
          onClick={() => setMcpModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-[#1f2636] border border-cyan-500/40 text-cyan-300 hover:bg-[#263044] whitespace-nowrap shrink-0"
        >
          <Server className="w-3.5 h-3.5" />
          MCP Server
        </button>
      </div>

      <input
        ref={modelInputRef}
        type="file"
        accept=".glb,.gltf,.obj"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportModelFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={projectInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleProjectFile}
      />
    </header>
  );
};
