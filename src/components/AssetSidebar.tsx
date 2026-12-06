import React, { useMemo, useState } from 'react';
import {
  Box,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  Flame,
  Globe2,
  Orbit,
  PackagePlus,
  PawPrint,
  Plus,
  Search,
  Sword,
  Trees,
  User,
} from 'lucide-react';
import { ASSET_CATALOG } from '../assets/catalog';
import { ENVIRONMENT_PRESETS } from '../environments/environmentPresets';
import { useStudioStore } from '../store/useStudioStore';
import { AssetCategory } from '../types/studio';

type TabKey = AssetCategory | 'environments';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'animals', label: 'Animals', icon: <PawPrint className="w-3.5 h-3.5" /> },
  { key: 'characters', label: 'Chars', icon: <User className="w-3.5 h-3.5" /> },
  { key: 'dinosaurs', label: 'Dinos', icon: <Flame className="w-3.5 h-3.5" /> },
  { key: 'nature', label: 'Nature', icon: <Trees className="w-3.5 h-3.5" /> },
  { key: 'buildings', label: 'Builds', icon: <Building2 className="w-3.5 h-3.5" /> },
  { key: 'props', label: 'Props', icon: <Box className="w-3.5 h-3.5" /> },
  { key: 'vehicles', label: 'Rides', icon: <Car className="w-3.5 h-3.5" /> },
  { key: 'space', label: 'Space', icon: <Orbit className="w-3.5 h-3.5" /> },
  { key: 'gaming', label: 'RPG', icon: <Sword className="w-3.5 h-3.5" /> },
  { key: 'environments', label: 'Worlds', icon: <Globe2 className="w-3.5 h-3.5" /> },
  { key: 'imported', label: 'Import', icon: <PackagePlus className="w-3.5 h-3.5" /> },
];

export const AssetSidebar: React.FC<{
  onSpawnAsset: (assetId: string) => void;
  onImportClick: () => void;
}> = ({ onSpawnAsset, onImportClick }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('animals');
  const [selectedSubcat, setSelectedSubcat] = useState<string>('All');
  const [query, setQuery] = useState('');

  const {
    importedAssets,
    addAssetToScene,
    applyEnvironmentPreset,
    getActiveScene,
    selectObject,
    selectedObjectId,
  } = useStudioStore();
  const activeScene = getActiveScene();

  const tabSubcategories = useMemo(() => {
    if (query.trim() || activeTab === 'environments' || activeTab === 'imported') {
      return [];
    }
    const seen = new Set<string>();
    ASSET_CATALOG.forEach((a) => {
      if (a.category === activeTab) seen.add(a.subcategory);
    });
    const list = Array.from(seen);
    return list.length > 1 ? ['All', ...list] : [];
  }, [activeTab, query]);

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ASSET_CATALOG.filter((a) => {
      if (q) {
        return (
          a.name.toLowerCase().includes(q) ||
          a.subcategory.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q)
        );
      }
      if (a.category !== activeTab) return false;
      if (selectedSubcat !== 'All' && a.subcategory !== selectedSubcat) return false;
      return true;
    });
  }, [activeTab, selectedSubcat, query]);

  if (collapsed) {
    return (
      <aside className="w-10 bg-[#13161d] border-r border-[#252a36] flex flex-col items-center py-2 shrink-0">
        <button
          onClick={() => setCollapsed(false)}
          title="Expand Asset Library"
          className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-72 bg-[#13161d] border-r border-[#252a36] flex flex-col shrink-0 overflow-hidden select-none">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[#252a36] flex items-center justify-between">
        <span className="font-display text-xs font-semibold tracking-wide text-slate-200">
          3D Asset Library
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono-num text-slate-400">
            {ASSET_CATALOG.length} assets
          </span>
          <button
            onClick={() => setCollapsed(true)}
            title="Collapse Sidebar"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-2.5 border-b border-[#252a36]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chair, mirror, cube, blox, car..."
            className="w-full bg-[#0e1015] border border-[#252a36] rounded pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-[#252a36] bg-[#101319]">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setActiveTab(t.key);
              setSelectedSubcat('All');
              setQuery('');
            }}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded text-[11px] font-medium transition-colors ${
              activeTab === t.key && !query
                ? 'bg-[#252b3b] text-amber-300'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#191d27]'
            }`}
          >
            {t.icon}
            <span className="truncate max-w-full">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Subcategory Filter Bar */}
      {tabSubcategories.length > 0 && (
        <div className="px-2 py-1.5 border-b border-[#252a36] bg-[#0f1218] flex flex-wrap gap-1">
          {tabSubcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubcat(sub)}
              className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                selectedSubcat === sub
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-[#171b24] border-[#252a36] text-slate-400 hover:text-slate-200'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Asset List / Environments / Imported */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {activeTab === 'environments' && !query ? (
          ENVIRONMENT_PRESETS.map((env) => {
            const isActive = activeScene.environment === env.id;
            return (
              <button
                key={env.id}
                onClick={() => applyEnvironmentPreset(env.id)}
                className={`w-full text-left p-2.5 rounded border transition-colors ${
                  isActive
                    ? 'bg-[#1f2636] border-amber-500/50 text-white'
                    : 'bg-[#171b24] border-[#252a36] text-slate-300 hover:border-slate-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{env.name}</span>
                  <span
                    className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                    style={{ backgroundColor: env.groundColor }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{env.description}</p>
              </button>
            );
          })
        ) : activeTab === 'imported' && !query ? (
          <div className="space-y-2">
            <button
              onClick={onImportClick}
              className="w-full py-2.5 px-3 rounded border border-dashed border-amber-500/50 text-amber-300 text-xs font-medium hover:bg-amber-500/10"
            >
              + Import GLB / GLTF / OBJ File
            </button>
            {importedAssets.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                No external 3D models imported yet.
              </p>
            ) : (
              importedAssets.map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    addAssetToScene(item.id, [0, 0, 0], {
                      name: item.name,
                      category: 'imported',
                      importedUrl: item.url,
                      importedFormat: item.format,
                    })
                  }
                  className="w-full flex items-center justify-between p-2 rounded bg-[#171b24] border border-[#252a36] hover:border-amber-500/50 text-left"
                >
                  <span className="text-xs font-medium text-slate-200 truncate">{item.name}</span>
                  <span className="text-[11px] uppercase text-slate-400 font-mono-num">
                    {item.format}
                  </span>
                </button>
              ))
            )}
          </div>
        ) : (
          filteredAssets.map((asset) => (
            <div
              key={asset.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/x-wildcraft-asset', asset.id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={() => onSpawnAsset(asset.id)}
              className="group flex items-center justify-between gap-2 p-2 rounded bg-[#171b24] border border-[#252a36] hover:border-amber-500/60 hover:bg-[#1c212c] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-7 h-7 rounded flex items-center justify-center shrink-0 border border-white/10"
                  style={{
                    background: `linear-gradient(135deg, ${asset.defaultColor}, ${asset.accentColor})`,
                  }}
                >
                  <span className="text-[10px] font-bold text-white drop-shadow">
                    {asset.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-200 truncate">{asset.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {asset.subcategory} · {asset.partsCount} parts
                  </div>
                </div>
              </div>
              <span className="p-1 rounded bg-[#232938] text-slate-300 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors shrink-0">
                <Plus className="w-3.5 h-3.5" />
              </span>
            </div>
          ))
        )}
      </div>

      {/* Scene Hierarchy Outliner (bottom of Left Sidebar) */}
      <div className="h-44 border-t border-[#252a36] flex flex-col bg-[#101319]">
        <div className="px-3 py-1.5 border-b border-[#252a36] flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-300">Scene Outliner</span>
          <span className="text-[11px] font-mono-num text-slate-400">
            {activeScene.objects.length} items
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {activeScene.objects.map((obj) => (
            <button
              key={obj.id}
              onClick={() => selectObject(obj.id)}
              className={`w-full flex items-center justify-between px-2 py-1 rounded text-left text-xs transition-colors ${
                obj.id === selectedObjectId
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-slate-300 hover:bg-[#1a1f2b]'
              }`}
            >
              <span className="truncate">{obj.name}</span>
              <span className="text-[10px] text-slate-500 ml-2 shrink-0">{obj.animation}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
