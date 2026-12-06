import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { ASSET_CATALOG, getAssetDefinition } from './src/assets/catalog';
import {
  createSceneFromPreset,
  ENVIRONMENT_PRESETS,
  LIGHTING_PRESETS,
} from './src/environments/environmentPresets';
import {
  AnimationPreset,
  CameraMode,
  EnvironmentPresetId,
  Keyframe,
  LightingPresetId,
  ProjectData,
  SceneData,
  SceneObjectData,
  Vec3,
} from './src/types/studio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

// Live server-side scene state synchronized with MCP tools & connected studio viewports
let liveScene: SceneData = createSceneFromPreset(
  'scene_wildlife',
  'Wildlife Adventure',
  'wildlife_adventure',
);

interface RenderedVideoEntry {
  renderId: string;
  filename: string;
  buffer: Buffer;
  durationSeconds: number;
  createdAt: string;
}

const savedProjects = new Map<string, ProjectData>();
const sseClients = new Set<Response>();
const renderedVideos = new Map<string, RenderedVideoEntry>();
const pendingRenders = new Map<
  string,
  {
    resolve: (entry: RenderedVideoEntry) => void;
    reject: (err: Error) => void;
    timer: NodeJS.Timeout;
  }
>();

function broadcastEvent(event: string, payload: unknown) {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  sseClients.forEach((res) => {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  });
}

function getBaseUrl(req?: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  if (req) {
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
    const host = req.get('host');
    if (host) return `${proto}://${host}`;
  }
  return `http://localhost:${PORT}`;
}

const MCP_TOOLS = [
  {
    name: 'list_threejs_assets',
    description:
      'List built-in procedural Three.js 3D assets (animals, characters, dinosaurs, nature, buildings, vehicles, space, gaming, props) with optional category or search filter. Includes 225+ Roblox-style (blox_*) and Minecraft-style (voxel_*) characters under category="characters", open-stage building interiors & skyscrapers under category="buildings", diverse landscapes under category="nature", furniture/mirrors/lamps/cabinets/whiteboards & 3D geometric shapes under category="props", modern cars/motorcycles under category="vehicles", space/planets, and RPG weapons/guns under category="gaming".',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['animals', 'characters', 'dinosaurs', 'nature', 'buildings', 'vehicles', 'space', 'gaming', 'props'],
        },
        query: { type: 'string' },
      },
    },
  },
  {
    name: 'get_asset_schema',
    description:
      'Retrieve full specification, part count, default colors, and supported animation presets for a Three.js asset.',
    inputSchema: {
      type: 'object',
      required: ['assetId'],
      properties: {
        assetId: { type: 'string' },
      },
    },
  },
  {
    name: 'generate_environment',
    description:
      'Generate a complete procedural Three.js environment preset (e.g. wildlife_adventure, tropical_jungle, african_savanna, forest, snow_mountain, desert, farm, countryside, ocean, island, city, fantasy_world, deep_space, rpg_arena, roblox_obby, minecraft_world, voxel_sunset_valley, interior_home, interior_school, interior_office, scenic_wonders). Set clearObjects=true for an empty stage with only the world lighting/ground.',
    inputSchema: {
      type: 'object',
      required: ['preset'],
      properties: {
        preset: {
          type: 'string',
          enum: ENVIRONMENT_PRESETS.map((e) => e.id),
        },
        clearObjects: { type: 'boolean' },
        duration: { type: 'number' },
      },
    },
  },
  {
    name: 'spawn_asset_in_scene',
    description:
      'Spawn a procedural Three.js 3D character or asset into the live 3D studio scene with position, rotation, scale, primaryColor, animation preset, and optional initial keyframes.',
    inputSchema: {
      type: 'object',
      required: ['assetId'],
      properties: {
        assetId: { type: 'string' },
        name: { type: 'string' },
        position: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        rotation: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        scale: { type: 'number' },
        animation: { type: 'string' },
        primaryColor: { type: 'string' },
        motionMode: {
          type: 'string',
          enum: ['static', 'patrol_circle', 'patrol_line', 'fly_circle'],
        },
        motionRadius: { type: 'number' },
      },
    },
  },
  {
    name: 'animate_scene_object',
    description:
      'Change animation state, playback speed, position, rotation, or scale of an existing object (by id or name) in the live Three.js scene.',
    inputSchema: {
      type: 'object',
      required: ['objectId'],
      properties: {
        objectId: { type: 'string' },
        animation: { type: 'string' },
        animationSpeed: { type: 'number' },
        position: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        rotation: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        scale: { type: 'number' },
      },
    },
  },
  {
    name: 'add_object_keyframe',
    description:
      'Add or update a timeline keyframe for a character or object at a specific time (seconds) to choreograph movement, rotation, scale, and animation state transitions over the video duration.',
    inputSchema: {
      type: 'object',
      required: ['objectId', 'time'],
      properties: {
        objectId: { type: 'string' },
        time: { type: 'number' },
        position: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        rotation: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        scale: { type: 'number' },
        animation: { type: 'string' },
      },
    },
  },
  {
    name: 'delete_scene_object',
    description:
      'Remove a specific object (by id or name) or pass clearAll=true to clear all objects from the active scene before building a new shot.',
    inputSchema: {
      type: 'object',
      properties: {
        objectId: { type: 'string' },
        clearAll: { type: 'boolean' },
      },
    },
  },
  {
    name: 'set_camera_keyframe',
    description:
      'Set camera mode/framing or add an animated camera keyframe at a specific time (seconds) for pans, dollies, and follow shots.',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['perspective_orbit', 'orthographic', 'cinematic', 'follow', 'fixed'],
        },
        followTargetId: { type: 'string' },
        position: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        target: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
        time: { type: 'number' },
      },
    },
  },
  {
    name: 'set_lighting_preset',
    description: 'Set atmosphere and lighting preset (day, sunrise, sunset, night).',
    inputSchema: {
      type: 'object',
      required: ['preset'],
      properties: {
        preset: { type: 'string', enum: ['day', 'sunrise', 'sunset', 'night'] },
      },
    },
  },
  {
    name: 'render_scene_video',
    description:
      'Render the active 3D scene timeline into a WebM video using an open WildCraft 3D Studio browser viewport. Automatically resets playback to 0s, records the full duration in clean cinema framing, downloads the video in the browser, and returns a downloadable WebM video URL.',
    inputSchema: {
      type: 'object',
      properties: {
        durationSeconds: { type: 'number' },
        filename: { type: 'string' },
        fps: { type: 'number' },
        cinemaMode: { type: 'boolean' },
      },
    },
  },
  {
    name: 'export_scene_spec',
    description: 'Export the active Three.js scene graph JSON including all objects, keyframes, transforms, lighting, and camera.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

const MCP_PROMPTS = [
  {
    name: 'direct_character_video',
    description:
      'Step-by-step director workflow for creating an animated 3D character video using WildCraft 3D MCP.',
    arguments: [
      {
        name: 'story',
        description: 'Short description of the character video to direct',
        required: true,
      },
    ],
  },
];

function findSceneObject(identifier: string): SceneObjectData | undefined {
  const lower = identifier.toLowerCase();
  return liveScene.objects.find(
    (o) => o.id === identifier || o.name.toLowerCase() === lower || o.assetId.toLowerCase() === lower,
  );
}

async function executeMcpTool(
  name: string,
  args: Record<string, unknown> = {},
  req?: Request,
): Promise<unknown> {
  switch (name) {
    case 'list_threejs_assets': {
      const cat = typeof args.category === 'string' ? args.category : '';
      const q = typeof args.query === 'string' ? args.query.toLowerCase().trim() : '';
      const list = ASSET_CATALOG.filter((a) => {
        if (cat && a.category !== cat) return false;
        if (
          q &&
          !a.name.toLowerCase().includes(q) &&
          !a.id.toLowerCase().includes(q) &&
          !a.subcategory.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      }).map((a) => ({
        id: a.id,
        name: a.name,
        category: a.category,
        subcategory: a.subcategory,
        animations: a.animations,
        partsCount: a.partsCount,
      }));
      return {
        count: list.length,
        assets: list,
      };
    }

    case 'get_asset_schema': {
      const assetId = String(args.assetId || '');
      const def = getAssetDefinition(assetId);
      if (!def) {
        throw new Error(`Unknown assetId: ${assetId}`);
      }
      return def;
    }

    case 'generate_environment': {
      const preset = String(args.preset || 'wildlife_adventure') as EnvironmentPresetId;
      if (!ENVIRONMENT_PRESETS.some((e) => e.id === preset)) {
        throw new Error(`Unknown environment preset: ${preset}`);
      }
      liveScene = createSceneFromPreset(liveScene.id, preset.replace(/_/g, ' '), preset);
      if (args.clearObjects === true) {
        liveScene.objects = [];
      }
      if (typeof args.duration === 'number') {
        liveScene.duration = Math.max(2, Math.min(120, args.duration));
      }
      broadcastEvent('mcp_command', {
        type: 'generate_environment',
        preset,
        clearObjects: Boolean(args.clearObjects),
        duration: liveScene.duration,
      });
      return {
        environment: preset,
        objectCount: liveScene.objects.length,
        duration: liveScene.duration,
        lighting: liveScene.lighting.preset,
      };
    }

    case 'spawn_asset_in_scene': {
      const assetId = String(args.assetId || '');
      const def = getAssetDefinition(assetId);
      if (!def) {
        throw new Error(`Unknown assetId: ${assetId}`);
      }
      const pos =
        Array.isArray(args.position) && args.position.length === 3
          ? (args.position.map(Number) as Vec3)
          : ([0, 0, 0] as Vec3);
      const rot =
        Array.isArray(args.rotation) && args.rotation.length === 3
          ? (args.rotation.map(Number) as Vec3)
          : ([0, 0, 0] as Vec3);
      const s = typeof args.scale === 'number' ? args.scale : def.defaultScale;
      const anim = (typeof args.animation === 'string'
        ? args.animation
        : def.defaultAnimation) as AnimationPreset;
      const motionMode =
        typeof args.motionMode === 'string'
          ? (args.motionMode as SceneObjectData['motionMode'])
          : 'static';
      const motionRadius = typeof args.motionRadius === 'number' ? args.motionRadius : 0;

      const obj: SceneObjectData = {
        id: `obj_${assetId}_mcp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        assetId,
        name: typeof args.name === 'string' ? args.name : def.name,
        category: def.category,
        position: pos,
        rotation: rot,
        scale: [s, s, s],
        animation: anim,
        animationSpeed: 1,
        animationStart: 0,
        animationEnd: 0,
        material: typeof args.primaryColor === 'string' ? { primaryColor: args.primaryColor } : {},
        keyframes: [],
        visible: true,
        motionMode,
        motionRadius,
      };
      liveScene.objects.push(obj);
      broadcastEvent('mcp_command', { type: 'spawn_asset', object: obj });
      return { spawned: obj, totalObjects: liveScene.objects.length };
    }

    case 'animate_scene_object': {
      const objectId = String(args.objectId || '');
      const target = findSceneObject(objectId);
      if (!target) {
        throw new Error(`Object not found: ${objectId}`);
      }
      const patch: Partial<SceneObjectData> = {};
      if (typeof args.animation === 'string') {
        target.animation = args.animation as AnimationPreset;
        patch.animation = target.animation;
      }
      if (typeof args.animationSpeed === 'number') {
        target.animationSpeed = args.animationSpeed;
        patch.animationSpeed = target.animationSpeed;
      }
      if (Array.isArray(args.position) && args.position.length === 3) {
        target.position = args.position.map(Number) as Vec3;
        patch.position = target.position;
      }
      if (Array.isArray(args.rotation) && args.rotation.length === 3) {
        target.rotation = args.rotation.map(Number) as Vec3;
        patch.rotation = target.rotation;
      }
      if (typeof args.scale === 'number') {
        target.scale = [args.scale, args.scale, args.scale];
        patch.scale = target.scale;
      }
      broadcastEvent('mcp_command', {
        type: 'update_object',
        objectId: target.id,
        patch,
      });
      return { updated: target };
    }

    case 'add_object_keyframe': {
      const objectId = String(args.objectId || '');
      const target = findSceneObject(objectId);
      if (!target) {
        throw new Error(`Object not found: ${objectId}`);
      }
      const t = Number(Math.max(0, Number(args.time ?? 0)).toFixed(2));
      const scaleNum = typeof args.scale === 'number' ? args.scale : undefined;
      const kf: Keyframe = {
        id: `kf_mcp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        time: t,
        position:
          Array.isArray(args.position) && args.position.length === 3
            ? (args.position.map(Number) as Vec3)
            : [...target.position],
        rotation:
          Array.isArray(args.rotation) && args.rotation.length === 3
            ? (args.rotation.map(Number) as Vec3)
            : [...target.rotation],
        scale: scaleNum !== undefined ? [scaleNum, scaleNum, scaleNum] : [...target.scale],
        animation: (typeof args.animation === 'string'
          ? args.animation
          : target.animation) as AnimationPreset,
      };
      target.keyframes = [...target.keyframes.filter((k) => Math.abs(k.time - t) > 0.05), kf];
      if (t > liveScene.duration) {
        liveScene.duration = Math.min(120, Math.ceil(t));
      }
      broadcastEvent('mcp_command', {
        type: 'add_object_keyframe',
        objectId: target.id,
        keyframe: kf,
        duration: liveScene.duration,
      });
      return {
        objectId: target.id,
        name: target.name,
        keyframe: kf,
        totalKeyframes: target.keyframes.length,
      };
    }

    case 'delete_scene_object': {
      if (args.clearAll === true) {
        liveScene.objects = [];
        broadcastEvent('mcp_command', { type: 'clear_objects' });
        return { cleared: true, totalObjects: 0 };
      }
      const objectId = String(args.objectId || '');
      const target = findSceneObject(objectId);
      if (!target) {
        throw new Error(`Object not found: ${objectId}`);
      }
      liveScene.objects = liveScene.objects.filter((o) => o.id !== target.id);
      broadcastEvent('mcp_command', { type: 'delete_object', objectId: target.id });
      return { deletedId: target.id, totalObjects: liveScene.objects.length };
    }

    case 'set_camera_keyframe': {
      const mode = typeof args.mode === 'string' ? (args.mode as CameraMode) : undefined;
      const pos =
        Array.isArray(args.position) && args.position.length === 3
          ? (args.position.map(Number) as Vec3)
          : undefined;
      const targetVec =
        Array.isArray(args.target) && args.target.length === 3
          ? (args.target.map(Number) as Vec3)
          : undefined;
      const followTargetId =
        typeof args.followTargetId === 'string'
          ? findSceneObject(args.followTargetId)?.id ?? args.followTargetId
          : undefined;

      if (mode) liveScene.camera.mode = mode;
      if (followTargetId) liveScene.camera.followTargetId = followTargetId;

      let addedKeyframe: Keyframe | undefined;
      if (typeof args.time === 'number') {
        const t = Number(Math.max(0, args.time).toFixed(2));
        addedKeyframe = {
          id: `camkf_mcp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          time: t,
          cameraPosition: pos ?? [...liveScene.camera.position],
          cameraTarget: targetVec ?? [...liveScene.camera.target],
        };
        liveScene.camera.keyframes = [
          ...liveScene.camera.keyframes.filter((k) => Math.abs(k.time - t) > 0.05),
          addedKeyframe,
        ];
      } else {
        if (pos) liveScene.camera.position = pos;
        if (targetVec) liveScene.camera.target = targetVec;
      }

      broadcastEvent('mcp_command', {
        type: 'set_camera',
        camera: liveScene.camera,
        keyframe: addedKeyframe,
        snapPose: typeof args.time !== 'number' && (Boolean(pos) || Boolean(targetVec)),
      });
      return { camera: liveScene.camera, keyframe: addedKeyframe };
    }

    case 'set_lighting_preset': {
      const preset = String(args.preset || 'day') as LightingPresetId;
      if (!LIGHTING_PRESETS[preset]) {
        throw new Error(`Unknown lighting preset: ${preset}`);
      }
      liveScene.lighting = { ...LIGHTING_PRESETS[preset] };
      broadcastEvent('mcp_command', { type: 'set_lighting', preset });
      return { lighting: liveScene.lighting };
    }

    case 'render_scene_video': {
      const durationSeconds = Math.max(
        2,
        Math.min(60, Number(args.durationSeconds ?? liveScene.duration ?? 8)),
      );
      const fps = Math.max(15, Math.min(60, Number(args.fps ?? 30)));
      const cinemaMode = args.cinemaMode !== false;
      const rawName = String(args.filename || liveScene.name || 'wildcraft_character_video')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_');
      const filename = rawName.endsWith('.webm') ? rawName : `${rawName}.webm`;
      const baseUrl = getBaseUrl(req);

      if (sseClients.size === 0) {
        return {
          status: 'viewport_not_connected',
          message:
            `Scene is staged (${liveScene.objects.length} objects, ${durationSeconds}s), ` +
            `but no WildCraft 3D Studio browser tab is currently open to capture WebGL frames. ` +
            `Open ${baseUrl} in a browser and re-run render_scene_video, or click "Render WebM" in the top toolbar.`,
          studioUrl: baseUrl,
          sceneDuration: durationSeconds,
          objectCount: liveScene.objects.length,
        };
      }

      liveScene.duration = durationSeconds;
      const renderId = `vid_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const rendered = await new Promise<RenderedVideoEntry>((resolve, reject) => {
        const timeoutMs = (durationSeconds + 15) * 1000;
        const timer = setTimeout(() => {
          pendingRenders.delete(renderId);
          reject(
            new Error(
              'Timed out waiting for the open WildCraft 3D Studio browser tab to upload the WebM video.',
            ),
          );
        }, timeoutMs);
        pendingRenders.set(renderId, { resolve, reject, timer });
        broadcastEvent('mcp_command', {
          type: 'render_video',
          renderId,
          durationSeconds,
          fps,
          filename,
          cinemaMode,
        });
      });

      return {
        status: 'rendered',
        renderId: rendered.renderId,
        filename: rendered.filename,
        durationSeconds: rendered.durationSeconds,
        sizeBytes: rendered.buffer.length,
        videoUrl: `${baseUrl}/api/videos/${rendered.renderId}`,
        listVideosUrl: `${baseUrl}/api/videos`,
      };
    }

    case 'export_scene_spec': {
      return liveScene;
    }

    default:
      throw new Error(`Unknown MCP tool: ${name}`);
  }
}

async function startServer() {
  const app = express();

  // CORS headers for MCP clients (Claude Desktop, Claude Code, MCP Inspector)
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization, Mcp-Session-Id');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Raw WebM video upload endpoint (must run before express.json for video/webm bodies)
  app.post(
    '/api/videos/:renderId',
    express.raw({ type: ['video/webm', 'application/octet-stream', '*/*'], limit: '100mb' }),
    (req: Request, res: Response) => {
      const renderId = String(req.params.renderId || '');
      const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || '');
      if (!renderId || buf.length === 0) {
        res.status(400).json({ error: 'Empty video payload' });
        return;
      }
      const filename =
        typeof req.query.filename === 'string' && req.query.filename
          ? req.query.filename
          : `${renderId}.webm`;
      const durationSeconds = Number(req.query.duration || liveScene.duration || 8);
      const entry: RenderedVideoEntry = {
        renderId,
        filename,
        buffer: buf,
        durationSeconds,
        createdAt: new Date().toISOString(),
      };
      renderedVideos.set(renderId, entry);

      const pending = pendingRenders.get(renderId);
      if (pending) {
        clearTimeout(pending.timer);
        pendingRenders.delete(renderId);
        pending.resolve(entry);
      }

      const baseUrl = getBaseUrl(req);
      res.json({
        ok: true,
        renderId,
        filename,
        sizeBytes: buf.length,
        url: `${baseUrl}/api/videos/${renderId}`,
      });
    },
  );

  app.get('/api/videos', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const videos = Array.from(renderedVideos.values()).map((v) => ({
      renderId: v.renderId,
      filename: v.filename,
      durationSeconds: v.durationSeconds,
      sizeBytes: v.buffer.length,
      createdAt: v.createdAt,
      url: `${baseUrl}/api/videos/${v.renderId}`,
    }));
    res.json({ count: videos.length, videos });
  });

  app.get('/api/videos/:renderId', (req: Request, res: Response) => {
    const entry = renderedVideos.get(String(req.params.renderId || ''));
    if (!entry) {
      res.status(404).json({ error: 'Video not found' });
      return;
    }
    res.setHeader('Content-Type', 'video/webm');
    res.setHeader('Content-Disposition', `inline; filename="${entry.filename}"`);
    res.send(entry.buffer);
  });

  app.use(express.json({ limit: '10mb' }));

  // MCP Info endpoint
  app.get('/api/mcp/info', (_req: Request, res: Response) => {
    res.json({
      serverName: 'wildcraft-threejs-mcp',
      version: '1.1.0',
      protocolVersion: '2024-11-05',
      connectedViewports: sseClients.size,
      endpoints: {
        jsonRpc: '/mcp',
        sseStream: '/mcp/sse',
        studioEvents: '/api/mcp/events',
        videos: '/api/videos',
      },
      tools: MCP_TOOLS,
      prompts: MCP_PROMPTS,
      resources: [
        { uri: 'threejs://catalog/assets', name: 'Three.js Asset Catalog (71 Assets)', mimeType: 'application/json' },
        { uri: 'threejs://catalog/environments', name: 'Environment Presets (12 Worlds)', mimeType: 'application/json' },
        { uri: 'threejs://scene/active', name: 'Active 3D Scene Graph', mimeType: 'application/json' },
      ],
    });
  });

  // Studio live SSE event stream so MCP tool calls update the active 3D viewport immediately
  app.get('/api/mcp/events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  // Sync client scene state with server for MCP export_scene_spec / animate_scene_object
  app.post('/api/scene/sync', (req: Request, res: Response) => {
    if (req.body && Array.isArray(req.body.objects)) {
      liveScene = req.body as SceneData;
    }
    res.json({ ok: true, objectCount: liveScene.objects.length });
  });

  // Asset catalog REST API
  app.get('/api/assets', (_req: Request, res: Response) => {
    res.json({ count: ASSET_CATALOG.length, assets: ASSET_CATALOG });
  });

  // Project save/load REST API
  app.get('/api/projects', (_req: Request, res: Response) => {
    res.json({ projects: Array.from(savedProjects.values()) });
  });

  app.post('/api/projects', (req: Request, res: Response) => {
    const proj = req.body as ProjectData;
    if (!proj || !proj.name) {
      res.status(400).json({ error: 'Invalid project payload' });
      return;
    }
    savedProjects.set(proj.name, proj);
    res.json({ ok: true, name: proj.name });
  });

  // MCP SSE endpoint (for external SSE MCP clients / Claude Desktop mcp-remote)
  const handleSseStream = (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    res.write(`event: endpoint\ndata: /mcp\n\n`);
    const keepAlive = setInterval(() => {
      res.write(': ping\n\n');
    }, 20000);
    req.on('close', () => {
      clearInterval(keepAlive);
    });
  };
  app.get('/mcp/sse', handleSseStream);
  app.get('/mcp', handleSseStream);
  app.delete('/mcp', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  // Primary MCP JSON-RPC 2.0 Streamable HTTP endpoint
  app.post('/mcp', async (req: Request, res: Response) => {
    const body = req.body;
    const id = body?.id ?? null;
    const method = body?.method;
    const params = body?.params ?? {};

    try {
      if (method === 'initialize') {
        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: {
              name: 'wildcraft-threejs-mcp',
              version: '1.1.0',
            },
          },
        });
        return;
      }

      if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
        res.status(204).end();
        return;
      }

      if (method === 'ping') {
        res.json({ jsonrpc: '2.0', id, result: {} });
        return;
      }

      if (method === 'tools/list') {
        res.json({
          jsonrpc: '2.0',
          id,
          result: { tools: MCP_TOOLS },
        });
        return;
      }

      if (method === 'tools/call') {
        const toolName = String(params.name || '');
        const toolArgs = (params.arguments || {}) as Record<string, unknown>;
        const output = await executeMcpTool(toolName, toolArgs, req);
        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
          },
        });
        return;
      }

      if (method === 'prompts/list') {
        res.json({
          jsonrpc: '2.0',
          id,
          result: { prompts: MCP_PROMPTS },
        });
        return;
      }

      if (method === 'prompts/get') {
        const promptName = String(params.name || '');
        if (promptName !== 'direct_character_video') {
          throw new Error(`Prompt not found: ${promptName}`);
        }
        const story = String(params.arguments?.story || 'An explorer meets a lion in the jungle');
        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            description: 'Workflow to direct and render a 3D character video via WildCraft MCP.',
            messages: [
              {
                role: 'user',
                content: {
                  type: 'text',
                  text:
                    `Direct a 3D animated video for: "${story}". ` +
                    `1) Call list_threejs_assets(category="characters") or list_threejs_assets(category="dinosaurs") to pick characters/dinosaurs. ` +
                    `2) Call generate_environment to set the world & duration. ` +
                    `3) Call spawn_asset_in_scene and add_object_keyframe to choreograph character movement and animations (walk, wave, talk, dance, jump). ` +
                    `4) Call set_camera_keyframe to frame/pan the camera. ` +
                    `5) Call render_scene_video to record and retrieve the final WebM video URL.`,
                },
              },
            ],
          },
        });
        return;
      }

      if (method === 'resources/list') {
        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            resources: [
              { uri: 'threejs://catalog/assets', name: 'Three.js Asset Catalog', mimeType: 'application/json' },
              { uri: 'threejs://catalog/environments', name: 'Environment Presets', mimeType: 'application/json' },
              { uri: 'threejs://scene/active', name: 'Active 3D Scene Graph', mimeType: 'application/json' },
            ],
          },
        });
        return;
      }

      if (method === 'resources/read') {
        const uri = String(params.uri || '');
        let contentObj: unknown = null;
        if (uri === 'threejs://catalog/assets') contentObj = ASSET_CATALOG;
        else if (uri === 'threejs://catalog/environments') contentObj = ENVIRONMENT_PRESETS;
        else if (uri === 'threejs://scene/active') contentObj = liveScene;
        else throw new Error(`Resource not found: ${uri}`);

        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(contentObj, null, 2),
              },
            ],
          },
        });
        return;
      }

      res.status(400).json({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Internal MCP error';
      res.json({
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: msg },
      });
    }
  });

  // Vite dev middleware or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WildCraft 3D Studio & MCP Server running on http://localhost:${PORT}`);
    console.log(`MCP JSON-RPC endpoint: http://localhost:${PORT}/mcp`);
  });
}

startServer();
