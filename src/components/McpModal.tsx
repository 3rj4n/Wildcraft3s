import React, { useEffect, useState } from 'react';
import { Check, Copy, Film, Play, Server, X } from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

interface McpToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

interface VideoEntry {
  renderId: string;
  filename: string;
  durationSeconds: number;
  sizeBytes: number;
  url: string;
}

const DEFAULT_ARGS: Record<string, string> = {
  list_threejs_assets: JSON.stringify({ category: 'characters' }, null, 2),
  get_asset_schema: JSON.stringify({ assetId: 'explorer' }, null, 2),
  generate_environment: JSON.stringify(
    { preset: 'tropical_jungle', clearObjects: false, duration: 8 },
    null,
    2,
  ),
  spawn_asset_in_scene: JSON.stringify(
    {
      assetId: 'explorer',
      name: 'Alex Explorer',
      position: [-2, 0, 1],
      scale: 1,
      animation: 'walk',
    },
    null,
    2,
  ),
  animate_scene_object: JSON.stringify(
    {
      objectId: 'Alex Explorer',
      animation: 'wave',
      animationSpeed: 1,
    },
    null,
    2,
  ),
  add_object_keyframe: JSON.stringify(
    {
      objectId: 'Alex Explorer',
      time: 3.5,
      position: [1.5, 0, 1],
      animation: 'dance',
    },
    null,
    2,
  ),
  delete_scene_object: JSON.stringify({ clearAll: false, objectId: 'Alex Explorer' }, null, 2),
  set_camera_keyframe: JSON.stringify(
    {
      mode: 'perspective_orbit',
      position: [0, 3.2, 8.5],
      target: [0, 1.2, 1],
    },
    null,
    2,
  ),
  set_lighting_preset: JSON.stringify({ preset: 'sunset' }, null, 2),
  render_scene_video: JSON.stringify(
    {
      durationSeconds: 6,
      filename: 'explorer_adventure.webm',
      fps: 30,
      cinemaMode: true,
    },
    null,
    2,
  ),
  export_scene_spec: JSON.stringify({}, null, 2),
};

export const McpModal: React.FC = () => {
  const { mcpModalOpen, setMcpModalOpen } = useStudioStore();
  const [tools, setTools] = useState<McpToolDef[]>([]);
  const [videos, setVideos] = useState<VideoEntry[]>([]);
  const [selectedTool, setSelectedTool] = useState<string>('spawn_asset_in_scene');
  const [argsJson, setArgsJson] = useState<string>(DEFAULT_ARGS.spawn_asset_in_scene);
  const [output, setOutput] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'desktop' | 'cli' | null>(null);

  const loadInfoAndVideos = () => {
    fetch('/api/mcp/info')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.tools)) setTools(data.tools);
      })
      .catch(() => {});

    fetch('/api/videos')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.videos)) setVideos(data.videos);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!mcpModalOpen) return;
    loadInfoAndVideos();
  }, [mcpModalOpen]);

  if (!mcpModalOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const claudeCliCmd = `claude mcp add --transport http wildcraft-threejs ${origin}/mcp`;
  const claudeDesktopSnippet = JSON.stringify(
    {
      mcpServers: {
        'wildcraft-threejs': {
          command: 'npx',
          args: ['-y', 'mcp-remote', `${origin}/mcp`],
        },
      },
    },
    null,
    2,
  );

  const handleRunTool = async () => {
    setRunning(true);
    try {
      const parsedArgs = JSON.parse(argsJson || '{}');
      const res = await fetch('/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: {
            name: selectedTool,
            arguments: parsedArgs,
          },
        }),
      });
      const data = await res.json();
      setOutput(JSON.stringify(data, null, 2));
      loadInfoAndVideos();
    } catch (err) {
      setOutput(err instanceof Error ? err.message : 'Failed to execute MCP tool');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-[#13161d] border border-[#2a3040] rounded-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#252a36] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-sm font-semibold text-white">
              Claude &amp; MCP Server — 3D Character Video Pipeline
            </h2>
          </div>
          <button
            onClick={() => setMcpModalOpen(false)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1e2330]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left: Claude Config + Tool List + Rendered Videos */}
          <div className="space-y-3">
            <div className="p-3 rounded bg-[#0e1015] border border-[#252a36] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  1. Connect Claude Code CLI
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(claudeCliCmd);
                    setCopiedMode('cli');
                    setTimeout(() => setCopiedMode(null), 1800);
                  }}
                  className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
                >
                  {copiedMode === 'cli' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedMode === 'cli' ? 'Copied' : 'Copy Command'}
                </button>
              </div>
              <pre className="text-[11px] font-mono-num text-cyan-200 overflow-x-auto bg-[#13161d] p-2 rounded border border-[#252a36]">
                {claudeCliCmd}
              </pre>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-slate-200">
                  2. Connect Claude Desktop (claude_desktop_config.json)
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(claudeDesktopSnippet);
                    setCopiedMode('desktop');
                    setTimeout(() => setCopiedMode(null), 1800);
                  }}
                  className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
                >
                  {copiedMode === 'desktop' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedMode === 'desktop' ? 'Copied' : 'Copy JSON'}
                </button>
              </div>
              <pre className="text-[11px] font-mono-num text-slate-300 overflow-x-auto">
                {claudeDesktopSnippet}
              </pre>
              <div className="text-[11px] text-slate-400 pt-1 border-t border-[#252a36]">
                Keep this browser studio tab open so Claude&apos;s{' '}
                <span className="font-mono-num text-amber-300">render_scene_video</span> tool
                records the live WebGL 3D video.
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-300">
                Available MCP Tools ({tools.length})
              </div>
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {tools.map((t) => (
                  <button
                    key={t.name}
                    onClick={() => {
                      setSelectedTool(t.name);
                      setArgsJson(DEFAULT_ARGS[t.name] ?? '{}');
                    }}
                    className={`w-full text-left p-2 rounded border transition-colors ${
                      selectedTool === t.name
                        ? 'bg-[#1f2636] border-cyan-500/60 text-white'
                        : 'bg-[#171b24] border-[#252a36] text-slate-300 hover:border-slate-500/50'
                    }`}
                  >
                    <div className="text-xs font-mono-num font-semibold text-cyan-300">
                      {t.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                      {t.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {videos.length > 0 && (
              <div className="p-2.5 rounded bg-[#0e1015] border border-[#252a36] space-y-1.5">
                <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" />
                  Rendered MCP Videos ({videos.length})
                </div>
                {videos.map((v) => (
                  <a
                    key={v.renderId}
                    href={v.url}
                    download={v.filename}
                    className="flex items-center justify-between text-[11px] px-2 py-1 rounded bg-[#171b24] hover:bg-[#1f2636] text-slate-200"
                  >
                    <span className="font-mono-num truncate">{v.filename}</span>
                    <span className="text-cyan-300 shrink-0 ml-2">
                      {v.durationSeconds}s · {(v.sizeBytes / 1024).toFixed(0)} KB
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right: Live Tool Runner & Sample Claude Prompt */}
          <div className="flex flex-col space-y-3">
            <div className="p-2.5 rounded bg-[#0e1015] border border-[#252a36] space-y-1">
              <div className="text-[11px] font-semibold text-amber-300">
                Example Prompt to Give Claude
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                &ldquo;Use the wildcraft-threejs MCP server: generate a sunset tropical_jungle scene,
                spawn an explorer character walking, add keyframes so they walk forward then wave
                and dance, frame a close camera shot, and render an 8-second WebM video.&rdquo;
              </p>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Execute Tool: <span className="font-mono-num text-amber-300">{selectedTool}</span>
              </span>
              <button
                onClick={handleRunTool}
                disabled={running}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {running ? 'Running...' : 'Run MCP Call'}
              </button>
            </div>

            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Arguments (JSON)</span>
              <textarea
                value={argsJson}
                onChange={(e) => setArgsJson(e.target.value)}
                rows={7}
                className="w-full bg-[#0e1015] border border-[#252a36] rounded p-2.5 text-xs font-mono-num text-slate-200 focus:outline-none focus:border-cyan-500/60"
              />
            </label>

            <div className="flex-1 flex flex-col min-h-[160px]">
              <span className="text-[11px] text-slate-400 mb-1">JSON-RPC Response</span>
              <pre className="flex-1 bg-[#0e1015] border border-[#252a36] rounded p-2.5 text-[11px] font-mono-num text-emerald-300 overflow-auto max-h-56">
                {output || '// Click "Run MCP Call" to test live Three.js MCP tool execution.'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
