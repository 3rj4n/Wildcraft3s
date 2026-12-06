import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Sliders,
  Sun,
  Trash2,
} from 'lucide-react';
import { getAssetDefinition } from '../assets/catalog';
import { useStudioStore } from '../store/useStudioStore';
import { AnimationPreset, LightingPresetId, Vec3 } from '../types/studio';

const ALL_ANIMS: AnimationPreset[] = [
  'idle',
  'walk',
  'run',
  'jump',
  'eat',
  'drink',
  'look_around',
  'sleep',
  'turn',
  'fly',
  'flap',
  'land',
  'takeoff',
  'wave',
  'talk',
  'dance',
  'sit',
  'wind_sway',
  'water_flow',
  'cloud_drift',
  'fire_flicker',
  'drive',
  'none',
];

export const PropertiesSidebar: React.FC<{
  onExportSelectedGLB: () => void;
}> = ({ onExportSelectedGLB }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<'object' | 'lighting'>('object');

  const {
    scenes,
    activeSceneId,
    selectedObjectId,
    updateObject,
    duplicateObject,
    deleteObject,
    setLightingPreset,
    updateLighting,
    updateCamera,
  } = useStudioStore();

  const activeScene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  const selected = activeScene.objects.find((o) => o.id === selectedObjectId) ?? null;
  const assetDef = selected ? getAssetDefinition(selected.assetId) : undefined;

  if (collapsed) {
    return (
      <aside className="w-10 bg-[#13161d] border-l border-[#252a36] flex flex-col items-center py-2 shrink-0">
        <button
          onClick={() => setCollapsed(false)}
          title="Expand Properties"
          className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  const updateVec = (field: 'position' | 'rotation' | 'scale', idx: 0 | 1 | 2, val: number) => {
    if (!selected || Number.isNaN(val)) return;
    const next: Vec3 = [...selected[field]] as Vec3;
    next[idx] = val;
    updateObject(selected.id, { [field]: next }, false);
  };

  return (
    <aside className="w-76 bg-[#13161d] border-l border-[#252a36] flex flex-col shrink-0 overflow-hidden select-none">
      {/* Header + Tabs */}
      <div className="px-3 py-2 border-b border-[#252a36] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-[#0e1015] p-0.5 rounded border border-[#252a36]">
          <button
            onClick={() => setTab('object')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${
              tab === 'object'
                ? 'bg-[#252b3b] text-amber-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Object
          </button>
          <button
            onClick={() => setTab('lighting')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${
              tab === 'lighting'
                ? 'bg-[#252b3b] text-amber-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Lighting
          </button>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          title="Collapse Panel"
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {tab === 'object' ? (
          !selected ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-xs text-slate-400">No 3D object selected.</p>
              <p className="text-[11px] text-slate-500">
                Click any animal, character, tree, or building in the viewport or Scene Outliner to edit transforms, materials, and animations.
              </p>
            </div>
          ) : (
            <>
              {/* Object Title + Actions */}
              <div className="space-y-2 pb-3 border-b border-[#252a36]">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) => updateObject(selected.id, { name: e.target.value })}
                    className="bg-[#0e1015] border border-[#252a36] rounded px-2 py-1 text-xs font-semibold text-white w-full focus:outline-none focus:border-amber-500/60"
                  />
                  <button
                    onClick={() => updateObject(selected.id, { visible: !selected.visible }, true)}
                    title={selected.visible ? 'Hide Object' : 'Show Object'}
                    className="p-1.5 rounded bg-[#1b202c] text-slate-300 hover:text-white"
                  >
                    {selected.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => duplicateObject(selected.id)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-[#1a1f2b] border border-[#2c3344] text-[11px] text-slate-200 hover:bg-[#232938]"
                  >
                    <Copy className="w-3 h-3" />
                    Duplicate
                  </button>
                  <button
                    onClick={onExportSelectedGLB}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-[#1a1f2b] border border-[#2c3344] text-[11px] text-slate-200 hover:bg-[#232938]"
                  >
                    <Download className="w-3 h-3" />
                    GLB
                  </button>
                  <button
                    onClick={() => deleteObject(selected.id)}
                    className="p-1.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25"
                    title="Delete Object"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  onClick={() =>
                    updateCamera({ mode: 'follow', followTargetId: selected.id })
                  }
                  className="w-full py-1 px-2 rounded bg-[#171b24] border border-[#252a36] text-[11px] text-cyan-300 hover:border-cyan-500/40"
                >
                  Follow With Camera
                </button>
              </div>

              {/* Transform X / Y / Z */}
              <div className="space-y-2.5 pb-3 border-b border-[#252a36]">
                <div className="text-[11px] font-semibold text-slate-300">Transform</div>
                {(
                  [
                    { label: 'Position', field: 'position', step: 0.25 },
                    { label: 'Rotation', field: 'rotation', step: 0.1 },
                    { label: 'Scale', field: 'scale', step: 0.1 },
                  ] as const
                ).map((row) => (
                  <div key={row.field} className="space-y-1">
                    <div className="text-[11px] text-slate-400">{row.label}</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
                        <label
                          key={axis}
                          className="flex items-center bg-[#0e1015] border border-[#252a36] rounded px-1.5 py-1"
                        >
                          <span
                            className={`text-[10px] font-semibold mr-1 ${
                              idx === 0
                                ? 'text-rose-400'
                                : idx === 1
                                ? 'text-emerald-400'
                                : 'text-sky-400'
                            }`}
                          >
                            {axis}
                          </span>
                          <input
                            type="number"
                            step={row.step}
                            value={selected[row.field][idx as 0 | 1 | 2]}
                            onChange={(e) =>
                              updateVec(row.field, idx as 0 | 1 | 2, parseFloat(e.target.value))
                            }
                            className="w-full bg-transparent text-[11px] font-mono-num text-slate-200 focus:outline-none"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Animation Settings */}
              <div className="space-y-2.5 pb-3 border-b border-[#252a36]">
                <div className="text-[11px] font-semibold text-slate-300">Animation</div>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Animation Preset</span>
                  <select
                    value={selected.animation}
                    onChange={(e) =>
                      updateObject(
                        selected.id,
                        { animation: e.target.value as AnimationPreset },
                        true,
                      )
                    }
                    className="w-full bg-[#0e1015] border border-[#252a36] rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500/60"
                  >
                    {(assetDef?.animations ?? ALL_ANIMS).map((a) => (
                      <option key={a} value={a}>
                        {a.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Speed</span>
                    <span className="font-mono-num text-slate-200">
                      {selected.animationSpeed.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={3}
                    step={0.1}
                    value={selected.animationSpeed}
                    onChange={(e) =>
                      updateObject(selected.id, {
                        animationSpeed: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">Start (s)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={selected.animationStart}
                      onChange={(e) =>
                        updateObject(selected.id, {
                          animationStart: Math.max(0, parseFloat(e.target.value) || 0),
                        })
                      }
                      className="w-full bg-[#0e1015] border border-[#252a36] rounded px-2 py-1 text-xs font-mono-num text-slate-200"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">End (0=All)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={selected.animationEnd}
                      onChange={(e) =>
                        updateObject(selected.id, {
                          animationEnd: Math.max(0, parseFloat(e.target.value) || 0),
                        })
                      }
                      className="w-full bg-[#0e1015] border border-[#252a36] rounded px-2 py-1 text-xs font-mono-num text-slate-200"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Path Motion</span>
                  <select
                    value={selected.motionMode ?? 'static'}
                    onChange={(e) =>
                      updateObject(selected.id, {
                        motionMode: e.target.value as typeof selected.motionMode,
                        motionRadius: selected.motionRadius || 2.5,
                      })
                    }
                    className="w-full bg-[#0e1015] border border-[#252a36] rounded px-2 py-1.5 text-xs text-slate-200"
                  >
                    <option value="static">Static Position</option>
                    <option value="patrol_circle">Walk / Swim Circle</option>
                    <option value="fly_circle">Soar / Fly Circle</option>
                    <option value="patrol_line">Patrol Back & Forth</option>
                  </select>
                </label>
              </div>

              {/* Material & Color */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-300">Material & Color</div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">Primary Color</span>
                  <input
                    type="color"
                    value={selected.material.primaryColor ?? assetDef?.defaultColor ?? '#d99b38'}
                    onChange={(e) =>
                      updateObject(selected.id, {
                        material: { ...selected.material, primaryColor: e.target.value },
                      })
                    }
                    className="w-8 h-6 rounded bg-transparent border border-[#252a36] cursor-pointer"
                  />
                </div>
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Roughness</span>
                    <span className="font-mono-num text-slate-200">
                      {(selected.material.roughness ?? 0.65).toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={selected.material.roughness ?? 0.65}
                    onChange={(e) =>
                      updateObject(selected.id, {
                        material: {
                          ...selected.material,
                          roughness: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Metalness</span>
                    <span className="font-mono-num text-slate-200">
                      {(selected.material.metalness ?? 0.05).toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={selected.material.metalness ?? 0.05}
                    onChange={(e) =>
                      updateObject(selected.id, {
                        material: {
                          ...selected.material,
                          metalness: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                </label>
              </div>
            </>
          )
        ) : (
          /* Lighting & Atmosphere Tab */
          <div className="space-y-3.5">
            <div>
              <div className="text-[11px] font-semibold text-slate-300 mb-2">Time of Day</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['day', 'sunrise', 'sunset', 'night'] as LightingPresetId[]).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setLightingPreset(preset)}
                    className={`py-1.5 px-2 rounded text-xs font-medium capitalize border ${
                      activeScene.lighting.preset === preset
                        ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                        : 'bg-[#171b24] border-[#252a36] text-slate-300 hover:border-slate-500/50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {(
              [
                { label: 'Sun Key Light', key: 'directionalIntensity', min: 0, max: 3, step: 0.05 },
                { label: 'Sky Hemisphere', key: 'hemisphereIntensity', min: 0, max: 2, step: 0.05 },
                { label: 'Ambient Fill', key: 'ambientIntensity', min: 0, max: 1.5, step: 0.05 },
                { label: 'Point Accent', key: 'pointLightIntensity', min: 0, max: 3, step: 0.05 },
                { label: 'Sun Elevation', key: 'sunElevation', min: 5, max: 85, step: 1 },
                { label: 'Sun Azimuth', key: 'sunAzimuth', min: -180, max: 180, step: 2 },
              ] as const
            ).map((ctrl) => (
              <label key={ctrl.key} className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">{ctrl.label}</span>
                  <span className="font-mono-num text-slate-200">
                    {activeScene.lighting[ctrl.key]}
                  </span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={activeScene.lighting[ctrl.key]}
                  onChange={(e) =>
                    updateLighting({ [ctrl.key]: parseFloat(e.target.value) })
                  }
                  className="w-full accent-amber-500"
                />
              </label>
            ))}

            <div className="pt-2 border-t border-[#252a36] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">Horizon Fog</span>
                <input
                  type="checkbox"
                  checked={activeScene.lighting.fogEnabled}
                  onChange={(e) => updateLighting({ fogEnabled: e.target.checked })}
                  className="accent-amber-500"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">Soft Shadows</span>
                <input
                  type="checkbox"
                  checked={activeScene.lighting.shadowsEnabled}
                  onChange={(e) => updateLighting({ shadowsEnabled: e.target.checked })}
                  className="accent-amber-500"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">Sky Color</span>
                <input
                  type="color"
                  value={activeScene.lighting.skyColor}
                  onChange={(e) =>
                    updateLighting({ skyColor: e.target.value, fogColor: e.target.value })
                  }
                  className="w-8 h-6 bg-transparent border border-[#252a36] rounded"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
