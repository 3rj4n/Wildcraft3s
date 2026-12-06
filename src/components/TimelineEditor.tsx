import React, { useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Diamond,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

export const TimelineEditor: React.FC<{
  onScrubTime: (t: number) => void;
}> = ({ onScrubTime }) => {
  const [collapsed, setCollapsed] = useState(false);
  const rulerRef = useRef<HTMLDivElement>(null);

  const {
    scenes,
    activeSceneId,
    selectedObjectId,
    isPlaying,
    loop,
    currentTime,
    togglePlay,
    resetPlayback,
    stepFrame,
    setLoop,
    setCurrentTime,
    setSceneDuration,
    addObjectKeyframe,
    updateObjectKeyframeTime,
    deleteObjectKeyframe,
    addCameraKeyframe,
    deleteCameraKeyframe,
    selectObject,
  } = useStudioStore();

  const activeScene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  const duration = activeScene.duration || 16;

  const scrubFromClientX = (clientX: number) => {
    const el = rulerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const t = Number((ratio * duration).toFixed(2));
    setCurrentTime(t);
    onScrubTime(t);
  };

  if (collapsed) {
    return (
      <div className="h-9 bg-[#13161d] border-t border-[#252a36] px-3 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className="text-xs font-medium text-amber-300 flex items-center gap-1"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <span className="text-xs font-mono-num text-slate-400">
            {currentTime.toFixed(2)}s / {duration}s
          </span>
        </div>
        <button
          onClick={() => setCollapsed(false)}
          className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
        >
          <ChevronUp className="w-3.5 h-3.5" />
          Timeline
        </button>
      </div>
    );
  }

  const secondsMarks = Array.from({ length: Math.min(24, Math.floor(duration) + 1) }, (_, i) => i);
  const animatedObjects = activeScene.objects.filter(
    (o) => o.keyframes.length > 0 || o.id === selectedObjectId || o.animation !== 'none',
  );

  return (
    <section className="h-48 bg-[#13161d] border-t border-[#252a36] flex flex-col shrink-0 select-none">
      {/* Timeline Header Bar */}
      <div className="h-9 px-3 border-b border-[#252a36] flex items-center justify-between gap-4 bg-[#101319]">
        <div className="flex items-center gap-1.5">
          <button
            onClick={resetPlayback}
            title="Reset to 0.0s"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              stepFrame(-1);
              onScrubTime(Math.max(0, currentTime - 1 / 30));
            }}
            title="Step Back 1 Frame"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={togglePlay}
            className="p-1 rounded bg-amber-500 text-slate-950 hover:bg-amber-400"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => {
              stepFrame(1);
              onScrubTime(Math.min(duration, currentTime + 1 / 30));
            }}
            title="Step Forward 1 Frame"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setLoop(!loop)}
            title="Toggle Loop"
            className={`p-1 rounded ${loop ? 'text-amber-300 bg-[#1e2330]' : 'text-slate-500'}`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>
          <span className="ml-2 text-xs font-mono-num text-slate-200">
            {currentTime.toFixed(2)}s / {duration.toFixed(0)}s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={!selectedObjectId}
            onClick={() => selectedObjectId && addObjectKeyframe(selectedObjectId)}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#1f2636] border border-amber-500/40 text-amber-300 hover:bg-[#273044] disabled:opacity-35"
          >
            <Diamond className="w-3 h-3" />
            + Object Keyframe
          </button>
          <button
            onClick={() => addCameraKeyframe()}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#1f2636] border border-cyan-500/40 text-cyan-300 hover:bg-[#273044]"
          >
            <Camera className="w-3 h-3" />
            + Camera Keyframe
          </button>
          <label className="flex items-center gap-1.5 text-[11px] text-slate-400 ml-2">
            <span>Duration</span>
            <input
              type="number"
              min={2}
              max={120}
              value={duration}
              onChange={(e) => setSceneDuration(parseFloat(e.target.value) || 16)}
              className="w-12 bg-[#0e1015] border border-[#252a36] rounded px-1.5 py-0.5 text-xs font-mono-num text-slate-200"
            />
            <span>s</span>
          </label>
          <button
            onClick={() => setCollapsed(true)}
            title="Collapse Timeline"
            className="p-1 rounded text-slate-400 hover:text-white"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tracks + Ruler Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Labels */}
        <div className="w-48 border-r border-[#252a36] bg-[#101319] overflow-y-auto shrink-0">
          <div className="h-6 border-b border-[#252a36] px-2.5 flex items-center text-[10px] font-semibold text-slate-400">
            Animation Tracks
          </div>
          {/* Camera Track Label */}
          <div className="h-7 px-2.5 border-b border-[#1c202a] flex items-center justify-between text-[11px] text-cyan-300">
            <span>Camera Path</span>
            <span className="font-mono-num text-[10px] text-slate-500">
              {activeScene.camera.keyframes.length} kf
            </span>
          </div>
          {animatedObjects.map((obj) => (
            <div
              key={obj.id}
              onClick={() => selectObject(obj.id)}
              className={`h-7 px-2.5 border-b border-[#1c202a] flex items-center justify-between text-[11px] cursor-pointer ${
                obj.id === selectedObjectId
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'text-slate-300 hover:bg-[#191d27]'
              }`}
            >
              <span className="truncate">{obj.name}</span>
              <span className="font-mono-num text-[10px] text-slate-500 ml-1 shrink-0">
                {obj.keyframes.length > 0 ? `${obj.keyframes.length} kf` : obj.animation}
              </span>
            </div>
          ))}
        </div>

        {/* Interactive Timeline Scrub & Keyframe Diamonds */}
        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden relative bg-[#0e1015]">
          {/* Seconds Ruler */}
          <div
            ref={rulerRef}
            onPointerDown={(e) => scrubFromClientX(e.clientX)}
            onPointerMove={(e) => {
              if (e.buttons === 1) scrubFromClientX(e.clientX);
            }}
            className="h-6 border-b border-[#252a36] relative cursor-ew-resize bg-[#12151c] shrink-0"
          >
            {secondsMarks.map((sec) => {
              const leftPct = (sec / duration) * 100;
              return (
                <div
                  key={sec}
                  style={{ left: `${leftPct}%` }}
                  className="absolute top-0 bottom-0 border-l border-[#2a3140] pl-1 text-[10px] font-mono-num text-slate-500 flex items-center"
                >
                  {sec}s
                </div>
              );
            })}
          </div>

          {/* Playhead vertical line */}
          <div
            style={{ left: `${Math.min(100, (currentTime / duration) * 100)}%` }}
            className="absolute top-0 bottom-0 w-px bg-amber-400 pointer-events-none z-20"
          />

          {/* Camera Keyframes Track */}
          <div className="h-7 border-b border-[#1c202a] relative shrink-0">
            {activeScene.camera.keyframes.map((kf) => (
              <button
                key={kf.id}
                style={{ left: `${(kf.time / duration) * 100}%` }}
                onClick={() => {
                  setCurrentTime(kf.time);
                  onScrubTime(kf.time);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  deleteCameraKeyframe(kf.id);
                }}
                title={`Camera @ ${kf.time}s (Right-click to delete)`}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-cyan-400 border border-slate-950 hover:scale-125 transition-transform"
              />
            ))}
          </div>

          {/* Object Tracks */}
          {animatedObjects.map((obj) => (
            <div
              key={obj.id}
              className={`h-7 border-b border-[#1c202a] relative shrink-0 ${
                obj.id === selectedObjectId ? 'bg-amber-500/5' : ''
              }`}
            >
              {obj.keyframes.map((kf) => (
                <div
                  key={kf.id}
                  style={{ left: `${(kf.time / duration) * 100}%` }}
                  className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center"
                >
                  <button
                    draggable
                    onDragEnd={(e) => {
                      const el = rulerRef.current;
                      if (!el) return;
                      const rect = el.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      updateObjectKeyframeTime(obj.id, kf.id, ratio * duration);
                    }}
                    onClick={() => {
                      selectObject(obj.id);
                      setCurrentTime(kf.time);
                      onScrubTime(kf.time);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      deleteObjectKeyframe(obj.id, kf.id);
                    }}
                    title={`${obj.name} @ ${kf.time}s (${kf.animation ?? obj.animation}) — Drag to move, Right-click to delete`}
                    className="w-3 h-3 rotate-45 bg-amber-400 border border-slate-950 hover:scale-125 transition-transform"
                  />
                  <button
                    onClick={() => deleteObjectKeyframe(obj.id, kf.id)}
                    className="hidden group-hover:block ml-1 text-rose-400"
                    title="Delete keyframe"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
