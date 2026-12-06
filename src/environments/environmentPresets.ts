import {
  EnvironmentPresetId,
  LightingPresetId,
  LightingSettings,
  SceneData,
  SceneObjectData,
} from '../types/studio';

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingSettings> = {
  day: {
    preset: 'day',
    ambientIntensity: 0.45,
    directionalIntensity: 1.55,
    hemisphereIntensity: 0.75,
    pointLightIntensity: 0.4,
    sunElevation: 48,
    sunAzimuth: 38,
    fogEnabled: true,
    fogDensity: 0.011,
    skyColor: '#8ecae6',
    fogColor: '#a8dadc',
    shadowsEnabled: true,
  },
  sunrise: {
    preset: 'sunrise',
    ambientIntensity: 0.4,
    directionalIntensity: 1.3,
    hemisphereIntensity: 0.65,
    pointLightIntensity: 0.6,
    sunElevation: 16,
    sunAzimuth: 75,
    fogEnabled: true,
    fogDensity: 0.014,
    skyColor: '#f4a261',
    fogColor: '#f6bd80',
    shadowsEnabled: true,
  },
  sunset: {
    preset: 'sunset',
    ambientIntensity: 0.35,
    directionalIntensity: 1.25,
    hemisphereIntensity: 0.55,
    pointLightIntensity: 0.75,
    sunElevation: 14,
    sunAzimuth: -70,
    fogEnabled: true,
    fogDensity: 0.015,
    skyColor: '#e76f51',
    fogColor: '#d97757',
    shadowsEnabled: true,
  },
  night: {
    preset: 'night',
    ambientIntensity: 0.25,
    directionalIntensity: 0.45,
    hemisphereIntensity: 0.35,
    pointLightIntensity: 1.2,
    sunElevation: 55,
    sunAzimuth: -30,
    fogEnabled: true,
    fogDensity: 0.016,
    skyColor: '#0f172a',
    fogColor: '#1e293b',
    shadowsEnabled: true,
  },
};

export interface EnvironmentMeta {
  id: EnvironmentPresetId;
  name: string;
  groundColor: string;
  groundSecondary: string;
  groundStyle: 'grass' | 'sand' | 'snow' | 'water' | 'urban' | 'space' | 'roblox' | 'voxel' | 'voxel_sunset';
  defaultLighting: LightingPresetId;
  description: string;
}

export const ENVIRONMENT_PRESETS: EnvironmentMeta[] = [
  {
    id: 'wildlife_adventure',
    name: 'Wildlife Adventure',
    groundColor: '#4f8f3d',
    groundSecondary: '#3f7930',
    groundStyle: 'grass',
    defaultLighting: 'day',
    description: 'Lush valley with river, mountains, walking lion, elephant, grazing giraffe, flying birds, and butterflies.',
  },
  {
    id: 'tropical_jungle',
    name: 'Tropical Jungle',
    groundColor: '#2d6a3e',
    groundSecondary: '#1f4f2c',
    groundStyle: 'grass',
    defaultLighting: 'day',
    description: 'Dense palm canopy, waterfall cliff, tiger, monkey, parrot, snake, and tropical flowers.',
  },
  {
    id: 'african_savanna',
    name: 'African Savanna',
    groundColor: '#9b8b42',
    groundSecondary: '#7e7032',
    groundStyle: 'sand',
    defaultLighting: 'sunset',
    description: 'Golden savanna plains with acacia-style oaks, watering lake, lion, giraffe, zebra, and elephant.',
  },
  {
    id: 'forest',
    name: 'Woodland Forest',
    groundColor: '#3d7033',
    groundSecondary: '#2d5726',
    groundStyle: 'grass',
    defaultLighting: 'day',
    description: 'Pine and oak woodland with bear, wolf, fox, deer, owl, campfire, and mossy boulders.',
  },
  {
    id: 'snow_mountain',
    name: 'Snow Mountain',
    groundColor: '#e2e8f0',
    groundSecondary: '#cbd5e1',
    groundStyle: 'snow',
    defaultLighting: 'day',
    description: 'Alpine snowfields with mountain peaks, snow mounds, pine trees, penguins, and wolf.',
  },
  {
    id: 'desert',
    name: 'Desert Canyon',
    groundColor: '#dcb879',
    groundSecondary: '#c49a56',
    groundStyle: 'sand',
    defaultLighting: 'sunrise',
    description: 'Warm sand dunes, desert rocks, palm oasis, snake, eagle, and explorer.',
  },
  {
    id: 'farm',
    name: 'Sunny Farm',
    groundColor: '#589a3e',
    groundSecondary: '#478030',
    groundStyle: 'grass',
    defaultLighting: 'day',
    description: 'Red barn, wooden fences, tractor truck, farmer, cow, sheep, pig, horse, and chickens.',
  },
  {
    id: 'countryside',
    name: 'Countryside Village',
    groundColor: '#549642',
    groundSecondary: '#447d35',
    groundStyle: 'grass',
    defaultLighting: 'sunrise',
    description: 'Cottage houses, arch bridge over a river, benches, trees, dog, cat, and villagers.',
  },
  {
    id: 'ocean',
    name: 'Open Ocean',
    groundColor: '#0284c7',
    groundSecondary: '#0369a1',
    groundStyle: 'water',
    defaultLighting: 'day',
    description: 'Deep ocean waters with swimming fish, soaring eagles, drifting clouds, and island peaks.',
  },
  {
    id: 'island',
    name: 'Tropical Island',
    groundColor: '#e3c486',
    groundSecondary: '#4f9143',
    groundStyle: 'sand',
    defaultLighting: 'day',
    description: 'Sandy island lagoon with palm trees, lake basin, parrot, turtle, and campfire.',
  },
  {
    id: 'city',
    name: 'Town & City',
    groundColor: '#475569',
    groundSecondary: '#334155',
    groundStyle: 'urban',
    defaultLighting: 'day',
    description: 'Paved roads, school, corner shop, houses, streetlights, cars, trucks, and citizens.',
  },
  {
    id: 'fantasy_world',
    name: 'Fantasy World',
    groundColor: '#3b6e5c',
    groundSecondary: '#2c5448',
    groundStyle: 'grass',
    defaultLighting: 'night',
    description: 'Volcano ridge, glowing moon and stars, superhero, butterflies, flowers, and waterfall.',
  },
  {
    id: 'deep_space',
    name: 'Outer Space Universe',
    groundColor: '#030712',
    groundSecondary: '#0f172a',
    groundStyle: 'space',
    defaultLighting: 'night',
    description: 'Cosmic universe with orbiting Solar System, Earth, Saturn, Mars, Jupiter, spiral galaxy, black hole, and space rocket.',
  },
  {
    id: 'rpg_arena',
    name: 'RPG Battle Arena',
    groundColor: '#3f6212',
    groundSecondary: '#365314',
    groundStyle: 'grass',
    defaultLighting: 'sunset',
    description: 'Action RPG battleground with Castle Bastion, Warp Portal, Treasure Chest, swords, wizard staff, Dragon, and blocky heroes.',
  },
  {
    id: 'roblox_obby',
    name: 'Roblox Obby World',
    groundColor: '#22c55e',
    groundSecondary: '#16a34a',
    groundStyle: 'roblox',
    defaultLighting: 'day',
    description: 'Glossy studded baseplate world with SpawnLocation pad, spinning rainbow Obby parkour, Tycoon dropper, stud trees, and blocky avatars.',
  },
  {
    id: 'minecraft_world',
    name: 'Voxel Block World',
    groundColor: '#5cb340',
    groundSecondary: '#3f8a2b',
    groundStyle: 'voxel',
    defaultLighting: 'day',
    description: 'Pixel-textured voxel landscape featuring Villager Cottage, Oak & Cherry trees, Snow Peak, Water Oasis, Obsidian Portal, and pixel mobs.',
  },
  {
    id: 'voxel_sunset_valley',
    name: 'Voxel Sunset Valley',
    groundColor: '#5cb340',
    groundSecondary: '#7c5334',
    groundStyle: 'voxel_sunset',
    defaultLighting: 'sunset',
    description: 'Golden sunset voxel canyon with waterfall cave cliffs, snowy ridge peaks, distant castle, fiery ring portal, village trucks, and Alex, Luna, Bolt & The Admin.',
  },
  {
    id: 'interior_home',
    name: 'Home Interior Set',
    groundColor: '#334155',
    groundSecondary: '#1e293b',
    groundStyle: 'urban',
    defaultLighting: 'day',
    description: 'Open-stage home interior cutaway featuring Living Room, Kitchen, and Bedroom sets ready for character filming.',
  },
  {
    id: 'interior_school',
    name: 'School Classroom Set',
    groundColor: '#334155',
    groundSecondary: '#1e293b',
    groundStyle: 'urban',
    defaultLighting: 'day',
    description: 'Open-stage school classroom interior with chalkboard, teacher desk, student desks, teacher, and students.',
  },
  {
    id: 'interior_office',
    name: 'Office & Tech Lab Set',
    groundColor: '#1e293b',
    groundSecondary: '#0f172a',
    groundStyle: 'urban',
    defaultLighting: 'day',
    description: 'Open-stage modern corporate office, futuristic tech lab, and coffee shop interior sets.',
  },
  {
    id: 'scenic_wonders',
    name: 'Scenic Landscape Wonders',
    groundColor: '#4f8f3d',
    groundSecondary: '#3f7930',
    groundStyle: 'grass',
    defaultLighting: 'sunrise',
    description: 'Grand showcase of diverse landscapes: Red Rock Mesa, Cascading Waterfall, Crystal Cavern, Floating Sky Island, Lavender Meadow, Autumn Grove, Glacier Lake & Coral Cove.',
  },
];

let objSeq = 100;
function makeObj(
  assetId: string,
  name: string,
  category: SceneObjectData['category'],
  position: [number, number, number],
  opts: Partial<SceneObjectData> = {},
): SceneObjectData {
  objSeq += 1;
  return {
    id: `obj_${assetId}_${objSeq}`,
    assetId,
    name,
    category,
    position,
    rotation: opts.rotation ?? [0, 0, 0],
    scale: opts.scale ?? [1, 1, 1],
    animation: opts.animation ?? 'idle',
    animationSpeed: opts.animationSpeed ?? 1,
    animationStart: opts.animationStart ?? 0,
    animationEnd: opts.animationEnd ?? 0,
    material: opts.material ?? {},
    keyframes: opts.keyframes ?? [],
    visible: true,
    motionMode: opts.motionMode ?? 'static',
    motionRadius: opts.motionRadius ?? 0,
  };
}

export function generateEnvironmentObjects(preset: EnvironmentPresetId): SceneObjectData[] {
  switch (preset) {
    case 'wildlife_adventure':
      return [
        // Background Mountains
        makeObj('mountain', 'North Peak', 'nature', [-14, 0, -20], { scale: [2.8, 2.6, 2.8], animation: 'none' }),
        makeObj('mountain', 'East Peak', 'nature', [13, 0, -22], { scale: [3.2, 3.0, 3.0], animation: 'none' }),
        makeObj('hill', 'Emerald Hill L', 'nature', [-11, 0, -10], { scale: [2.2, 1.4, 2.0], animation: 'none' }),
        makeObj('hill', 'Emerald Hill R', 'nature', [12, 0, -11], { scale: [2.0, 1.3, 1.9], animation: 'none' }),
        // River
        makeObj('river', 'Valley River A', 'nature', [0, 0, -5], { scale: [1.3, 1, 1.5], rotation: [0, 0.22, 0], animation: 'water_flow' }),
        makeObj('river', 'Valley River B', 'nature', [2.2, 0, 7], { scale: [1.3, 1, 1.4], rotation: [0, -0.18, 0], animation: 'water_flow' }),
        makeObj('bridge', 'Wooden Crossing', 'buildings', [1.2, 0, 1.2], { scale: [1.2, 1.1, 1.1], rotation: [0, 0.1, 0], animation: 'none' }),
        // Trees
        makeObj('oak_tree', 'Tall Oak', 'nature', [-5.8, 0, -2.5], { scale: [1.35, 1.35, 1.35], animation: 'wind_sway' }),
        makeObj('oak_tree', 'Savanna Oak', 'nature', [6.5, 0, -4.5], { scale: [1.45, 1.5, 1.45], animation: 'wind_sway' }),
        makeObj('pine_tree', 'Highland Pine A', 'nature', [-9.5, 0, -6.5], { scale: [1.3, 1.4, 1.3], animation: 'wind_sway' }),
        makeObj('pine_tree', 'Highland Pine B', 'nature', [9.8, 0, -7.2], { scale: [1.25, 1.3, 1.25], animation: 'wind_sway' }),
        makeObj('palm_tree', 'Riverside Palm', 'nature', [-3.6, 0, 4.2], { scale: [1.15, 1.15, 1.15], animation: 'wind_sway' }),
        // Rocks, Grass, Flowers
        makeObj('rock', 'River Boulders', 'nature', [-2.8, 0, -1.8], { scale: [1.1, 1.1, 1.1], animation: 'none' }),
        makeObj('rock', 'Hillside Rock', 'nature', [4.5, 0, 3.6], { scale: [0.9, 0.9, 0.9], animation: 'none' }),
        makeObj('grass_patch', 'Meadow Grass A', 'nature', [-4.2, 0, 1.5], { animation: 'wind_sway' }),
        makeObj('grass_patch', 'Meadow Grass B', 'nature', [5.1, 0, -1.2], { animation: 'wind_sway' }),
        makeObj('flowers', 'Wildflowers A', 'nature', [-3.2, 0, 2.4], { animation: 'wind_sway' }),
        makeObj('flowers', 'Wildflowers B', 'nature', [4.2, 0, 2.0], { animation: 'wind_sway' }),
        // Moving Clouds & Sun
        makeObj('sun', 'Warm Sun', 'nature', [14, 14, -18], { scale: [1.4, 1.4, 1.4], animation: 'idle' }),
        makeObj('cloud', 'Drifting Cloud A', 'nature', [-7, 9.5, -10], { scale: [1.5, 1.3, 1.3], animation: 'cloud_drift', motionMode: 'patrol_line', motionRadius: 6 }),
        makeObj('cloud', 'Drifting Cloud B', 'nature', [6, 10.5, -12], { scale: [1.7, 1.4, 1.4], animation: 'cloud_drift', motionMode: 'patrol_line', motionRadius: 8 }),
        // Animated Hero Animals
        makeObj('lion', 'Walking Lion', 'animals', [-3.8, 0, 0.2], {
          scale: [1.1, 1.1, 1.1],
          rotation: [0, 0.7, 0],
          animation: 'walk',
          motionMode: 'patrol_circle',
          motionRadius: 2.2,
        }),
        makeObj('elephant', 'Elephant', 'animals', [-6.4, 0, 3.0], {
          scale: [1.25, 1.25, 1.25],
          rotation: [0, 1.1, 0],
          animation: 'idle',
        }),
        makeObj('giraffe', 'Grazing Giraffe', 'animals', [6.2, 0, -2.5], {
          scale: [1.3, 1.3, 1.3],
          rotation: [0, -0.75, 0],
          animation: 'eat',
        }),
        makeObj('eagle', 'Soaring Eagle', 'animals', [0, 7.2, -3], {
          scale: [1.15, 1.15, 1.15],
          animation: 'fly',
          motionMode: 'fly_circle',
          motionRadius: 6.5,
        }),
        makeObj('parrot', 'Jungle Macaw', 'animals', [-3.5, 5.8, 1.5], {
          scale: [1.0, 1.0, 1.0],
          animation: 'fly',
          motionMode: 'fly_circle',
          motionRadius: 4.5,
        }),
        makeObj('butterfly', 'Monarch Butterfly A', 'animals', [-3.1, 1.1, 2.3], {
          scale: [0.85, 0.85, 0.85],
          animation: 'fly',
          motionMode: 'fly_circle',
          motionRadius: 1.2,
        }),
        makeObj('butterfly', 'Monarch Butterfly B', 'animals', [4.1, 1.2, 1.9], {
          scale: [0.8, 0.8, 0.8],
          animation: 'fly',
          motionMode: 'fly_circle',
          motionRadius: 1.1,
        }),
      ];

    case 'tropical_jungle':
      return [
        makeObj('waterfall', 'Jungle Waterfall', 'nature', [0, 0, -9], { scale: [1.7, 1.7, 1.7], animation: 'water_flow' }),
        makeObj('palm_tree', 'Canopy Palm A', 'nature', [-5, 0, -4], { scale: [1.4, 1.4, 1.4], animation: 'wind_sway' }),
        makeObj('palm_tree', 'Canopy Palm B', 'nature', [5.5, 0, -3], { scale: [1.5, 1.5, 1.5], animation: 'wind_sway' }),
        makeObj('oak_tree', 'Rainforest Tree', 'nature', [-7, 0, 2], { scale: [1.5, 1.6, 1.5], animation: 'wind_sway' }),
        makeObj('bush', 'Tropical Bush', 'nature', [3.2, 0, 1.5], { animation: 'wind_sway' }),
        makeObj('flowers', 'Orchid Patch', 'nature', [-2.5, 0, 3], { animation: 'wind_sway' }),
        makeObj('tiger', 'Bengal Tiger', 'animals', [-2.2, 0, 0.5], { animation: 'walk', motionMode: 'patrol_circle', motionRadius: 2.0 }),
        makeObj('monkey', 'Playful Monkey', 'animals', [3.8, 0, -0.5], { animation: 'dance' }),
        makeObj('snake', 'Emerald Python', 'animals', [0.5, 0, 3.2], { animation: 'walk' }),
        makeObj('parrot', 'Macaw Parrot', 'animals', [0, 5.2, -1], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 4.5 }),
        makeObj('crocodile', 'River Croc', 'animals', [0.5, 0, -4.5], { animation: 'idle' }),
      ];

    case 'african_savanna':
      return [
        makeObj('sun', 'Savanna Sun', 'nature', [12, 11, -18], { scale: [1.6, 1.6, 1.6] }),
        makeObj('lake', 'Watering Hole', 'nature', [2, 0, 1], { scale: [1.8, 1, 1.8], animation: 'water_flow' }),
        makeObj('oak_tree', 'Acacia Tree', 'nature', [-6, 0, -4], { scale: [1.5, 1.2, 1.5], animation: 'wind_sway' }),
        makeObj('rock', 'Kopje Outcrop', 'nature', [-8, 0, -7], { scale: [1.8, 1.4, 1.8], animation: 'none' }),
        makeObj('lion', 'Pride Lion', 'animals', [-3.5, 0, 2], { animation: 'walk', motionMode: 'patrol_circle', motionRadius: 2.4 }),
        makeObj('zebra', 'Plains Zebra', 'animals', [6.5, 0, -2], { animation: 'run', motionMode: 'patrol_circle', motionRadius: 3.0 }),
        makeObj('giraffe', 'Tall Giraffe', 'animals', [-5.2, 0, -2.5], { scale: [1.3, 1.3, 1.3], animation: 'eat' }),
        makeObj('elephant', 'Bull Elephant', 'animals', [3.2, 0, 4.2], { scale: [1.3, 1.3, 1.3], animation: 'drink', rotation: [0, 3.14, 0] }),
      ];

    case 'forest':
      return [
        makeObj('pine_tree', 'Pine A', 'nature', [-6, 0, -4], { scale: [1.4, 1.5, 1.4], animation: 'wind_sway' }),
        makeObj('pine_tree', 'Pine B', 'nature', [5.5, 0, -5], { scale: [1.5, 1.6, 1.5], animation: 'wind_sway' }),
        makeObj('oak_tree', 'Ancient Oak', 'nature', [0, 0, -7], { scale: [1.6, 1.6, 1.6], animation: 'wind_sway' }),
        makeObj('campfire', 'Forest Campfire', 'buildings', [0, 0, 1.5], { animation: 'fire_flicker' }),
        makeObj('bear', 'Grizzly Bear', 'animals', [-3.5, 0, 0.5], { animation: 'walk', rotation: [0, 1.2, 0] }),
        makeObj('deer', 'Woodland Stag', 'animals', [4.2, 0, 0.8], { animation: 'look_around', rotation: [0, -0.8, 0] }),
        makeObj('fox', 'Red Fox', 'animals', [-1.8, 0, 3.2], { animation: 'idle', rotation: [0, 0.5, 0] }),
        makeObj('wolf', 'Timber Wolf', 'animals', [3.2, 0, -2.8], { animation: 'look_around' }),
        makeObj('owl', 'Barn Owl', 'animals', [0.2, 3.4, -6.2], { animation: 'look_around' }),
      ];

    case 'snow_mountain':
      return [
        makeObj('mountain', 'Alpine Summit', 'nature', [-8, 0, -14], { scale: [3.2, 3.0, 3.2], animation: 'none' }),
        makeObj('mountain', 'Glacier Peak', 'nature', [9, 0, -16], { scale: [3.4, 3.2, 3.4], animation: 'none' }),
        makeObj('snow_landscape', 'Snow Drift L', 'nature', [-5, 0, -2], { scale: [1.5, 1.3, 1.5], animation: 'none' }),
        makeObj('snow_landscape', 'Snow Drift R', 'nature', [5, 0, -3], { scale: [1.4, 1.2, 1.4], animation: 'none' }),
        makeObj('pine_tree', 'Frosted Pine', 'nature', [-4.5, 0, 2.5], { scale: [1.3, 1.4, 1.3], animation: 'wind_sway' }),
        makeObj('penguin', 'Emperor Penguin A', 'animals', [-1.2, 0, 2], { animation: 'walk' }),
        makeObj('penguin', 'Emperor Penguin B', 'animals', [1.2, 0, 2.5], { animation: 'dance', rotation: [0, -0.5, 0] }),
        makeObj('wolf', 'Arctic Wolf', 'animals', [4.5, 0, 1.2], { material: { primaryColor: '#e2e8f0' }, animation: 'look_around' }),
      ];

    case 'desert':
      return [
        makeObj('sun', 'Desert Sun', 'nature', [10, 12, -16], { scale: [1.5, 1.5, 1.5] }),
        makeObj('palm_tree', 'Oasis Palm', 'nature', [3.5, 0, -2], { animation: 'wind_sway' }),
        makeObj('lake', 'Desert Oasis', 'nature', [2.5, 0, 0.5], { scale: [1.2, 1, 1.2], animation: 'water_flow' }),
        makeObj('rock', 'Sandstone Boulder', 'nature', [-5, 0, -3], { scale: [1.6, 1.4, 1.4], material: { primaryColor: '#b45309' }, animation: 'none' }),
        makeObj('explorer', 'Desert Explorer', 'characters', [-2.2, 0, 1.8], { animation: 'wave' }),
        makeObj('snake', 'Sidewinder Snake', 'animals', [0.5, 0, 3.2], { material: { primaryColor: '#d97706' }, animation: 'walk' }),
        makeObj('eagle', 'Canyon Eagle', 'animals', [0, 6.5, -2], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 5.5 }),
      ];

    case 'farm':
      return [
        makeObj('barn', 'Red Barn', 'buildings', [-4, 0, -5], { scale: [1.4, 1.4, 1.4], animation: 'none' }),
        makeObj('fence', 'Pasture Fence A', 'buildings', [-1.5, 0, 2.5], { animation: 'none' }),
        makeObj('fence', 'Pasture Fence B', 'buildings', [1.2, 0, 2.5], { animation: 'none' }),
        makeObj('truck', 'Farm Pickup', 'vehicles', [5.5, 0, -3], { material: { primaryColor: '#16a34a' }, animation: 'idle', rotation: [0, -0.4, 0] }),
        makeObj('farmer', 'Farmer', 'characters', [-1.8, 0, 0.5], { animation: 'wave' }),
        makeObj('cow', 'Dairy Cow', 'animals', [2.2, 0, -1], { animation: 'eat', rotation: [0, -0.6, 0] }),
        makeObj('sheep', 'Fluffy Sheep', 'animals', [4.2, 0, 1.2], { animation: 'eat' }),
        makeObj('pig', 'Pink Pig', 'animals', [-3.8, 0, 1.2], { animation: 'walk' }),
        makeObj('chicken', 'Farm Hen', 'animals', [-0.2, 0, 1.4], { animation: 'eat' }),
        makeObj('horse', 'Farm Horse', 'animals', [6.5, 0, 3], { animation: 'idle', rotation: [0, -1.2, 0] }),
      ];

    case 'countryside':
      return [
        makeObj('house', 'Country Cottage', 'buildings', [-4.5, 0, -4], { scale: [1.3, 1.3, 1.3], animation: 'none' }),
        makeObj('river', 'Village Creek', 'nature', [1.5, 0, 0], { scale: [1.1, 1, 1.4], animation: 'water_flow' }),
        makeObj('bridge', 'Stone & Wood Bridge', 'buildings', [1.5, 0, 0], { animation: 'none' }),
        makeObj('oak_tree', 'Village Oak', 'nature', [-6.5, 0, 2], { animation: 'wind_sway' }),
        makeObj('bench', 'Creek Bench', 'buildings', [-2.2, 0, 2.5], { rotation: [0, 0.5, 0], animation: 'none' }),
        makeObj('female', 'Villager', 'characters', [-1.6, 0, 1.2], { animation: 'wave' }),
        makeObj('dog', 'Golden Dog', 'animals', [-0.6, 0, 1.8], { animation: 'idle' }),
        makeObj('cat', 'Tabby Cat', 'animals', [-3.2, 0, -1.8], { animation: 'idle' }),
        makeObj('duck', 'Creek Duck', 'animals', [1.5, 0, 2.5], { animation: 'walk' }),
      ];

    case 'ocean':
      return [
        makeObj('hill', 'Sandbar Mound', 'nature', [-7, 0, -8], { scale: [1.6, 0.9, 1.6], material: { primaryColor: '#e3c486' }, animation: 'none' }),
        makeObj('palm_tree', 'Atoll Palm', 'nature', [-7, 0.6, -8], { animation: 'wind_sway' }),
        makeObj('cloud', 'Sea Cloud A', 'nature', [-5, 8, -9], { animation: 'cloud_drift' }),
        makeObj('cloud', 'Sea Cloud B', 'nature', [6, 9, -11], { animation: 'cloud_drift' }),
        makeObj('fish', 'Reef Fish A', 'animals', [-1.5, 0.4, 1], { animation: 'walk', motionMode: 'patrol_circle', motionRadius: 2.2 }),
        makeObj('fish', 'Reef Fish B', 'animals', [2.0, 0.5, -1], { material: { primaryColor: '#38bdf8' }, animation: 'walk', motionMode: 'patrol_circle', motionRadius: 2.6 }),
        makeObj('turtle', 'Sea Turtle', 'animals', [0, 0.1, 2.5], { animation: 'walk' }),
        makeObj('eagle', 'Sea Eagle', 'animals', [0, 6.2, 0], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 5.5 }),
      ];

    case 'island':
      return [
        makeObj('lake', 'Lagoon Pool', 'nature', [2.5, 0, 1.5], { scale: [1.5, 1, 1.5], animation: 'water_flow' }),
        makeObj('palm_tree', 'Beach Palm A', 'nature', [-4.5, 0, -2], { scale: [1.3, 1.3, 1.3], animation: 'wind_sway' }),
        makeObj('palm_tree', 'Beach Palm B', 'nature', [-2.2, 0, -4.5], { scale: [1.2, 1.2, 1.2], animation: 'wind_sway' }),
        makeObj('campfire', 'Beach Bonfire', 'buildings', [-1.5, 0, 1.8], { animation: 'fire_flicker' }),
        makeObj('explorer', 'Island Explorer', 'characters', [-3.0, 0, 2.0], { animation: 'dance' }),
        makeObj('parrot', 'Island Parrot', 'animals', [0, 4.8, -1], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 4.0 }),
        makeObj('turtle', 'Shore Turtle', 'animals', [0.8, 0, 3.2], { animation: 'walk' }),
      ];

    case 'city':
      return [
        makeObj('road', 'Main Avenue A', 'buildings', [0, 0, 2], { scale: [1.5, 1, 1.8], animation: 'none' }),
        makeObj('road', 'Main Avenue B', 'buildings', [0, 0, -9], { scale: [1.5, 1, 1.8], animation: 'none' }),
        makeObj('skyscraper', 'Metro Glass Tower', 'buildings', [-6.5, 0, -8.5], { rotation: [0, Math.PI / 2, 0], scale: [1.3, 1.3, 1.3], animation: 'none' }),
        makeObj('office_tower', 'Apex Corporate Plaza', 'buildings', [-6.2, 0, -1.5], { rotation: [0, Math.PI / 2, 0], scale: [1.2, 1.2, 1.2], animation: 'none' }),
        makeObj('modern_mall', 'Central Shopping Mall', 'buildings', [-6.8, 0, 5.5], { rotation: [0, Math.PI / 2, 0], scale: [1.15, 1.15, 1.15], animation: 'none' }),
        makeObj('hotel_tower', 'Grand Skyline Hotel', 'buildings', [6.5, 0, -7.5], { rotation: [0, -Math.PI / 2, 0], scale: [1.25, 1.25, 1.25], animation: 'none' }),
        makeObj('apartment_tower', 'Parkview Residences', 'buildings', [6.2, 0, -0.5], { rotation: [0, -Math.PI / 2, 0], scale: [1.2, 1.2, 1.2], animation: 'none' }),
        makeObj('hospital', 'City Medical Center', 'buildings', [6.8, 0, 6.2], { rotation: [0, -Math.PI / 2, 0], scale: [1.15, 1.15, 1.15], animation: 'none' }),
        makeObj('observatory_tower', 'Skyline Needle Spire', 'buildings', [0, 0, -17], { scale: [1.35, 1.35, 1.35], animation: 'none' }),
        makeObj('streetlight', 'Street Lamp L', 'buildings', [-2.8, 0, 2.2], { animation: 'idle' }),
        makeObj('streetlight', 'Street Lamp R', 'buildings', [2.8, 0, -2.2], { rotation: [0, Math.PI, 0], animation: 'idle' }),
        makeObj('sports_car', 'Red Supercar', 'vehicles', [-1.0, 0, 3.2], { animation: 'drive', motionMode: 'patrol_line', motionRadius: 5.5 }),
        makeObj('ev_suv', 'Electric SUV', 'vehicles', [1.0, 0, -4.5], { rotation: [0, Math.PI, 0], animation: 'drive' }),
        makeObj('motorcycle', 'Sport Superbike', 'vehicles', [2.4, 0, 1.2], { animation: 'drive' }),
        makeObj('male', 'City Architect', 'characters', [-3.3, 0, 0.5], { animation: 'talk' }),
        makeObj('female', 'Pedestrian', 'characters', [3.2, 0, 1.5], { animation: 'wave' }),
      ];

    case 'fantasy_world':
      return [
        makeObj('volcano', 'Ember Volcano', 'nature', [-9, 0, -14], { scale: [2.2, 2.2, 2.2], animation: 'fire_flicker' }),
        makeObj('waterfall', 'Mystic Falls', 'nature', [7, 0, -10], { scale: [1.6, 1.6, 1.6], animation: 'water_flow' }),
        makeObj('moon', 'Crescent Moon', 'nature', [8, 12, -16], { scale: [1.6, 1.6, 1.6] }),
        makeObj('stars', 'Starlight Cluster', 'nature', [-4, 11, -14], { scale: [1.8, 1.8, 1.8] }),
        makeObj('flowers', 'Glowing Blooms', 'nature', [-2.5, 0, 2], { material: { primaryColor: '#a855f7' }, animation: 'wind_sway' }),
        makeObj('superhero', 'Sky Guardian', 'characters', [0, 1.5, 0], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 3.5 }),
        makeObj('owl', 'Mystic Owl', 'animals', [3.2, 0, 1.5], { animation: 'look_around' }),
        makeObj('butterfly', 'Starlight Butterfly', 'animals', [-2.5, 1.5, 2], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 1.5 }),
      ];

    case 'deep_space':
      return [
        makeObj('solar_system', 'Solar System Core', 'space', [0, 4.2, -3.5], { scale: [1.5, 1.5, 1.5], animation: 'idle' }),
        makeObj('earth', 'Planet Earth', 'space', [-6.5, 4.5, 2.5], { scale: [1.35, 1.35, 1.35], animation: 'idle' }),
        makeObj('saturn', 'Ringed Saturn', 'space', [7.2, 5.2, 1.5], { scale: [1.45, 1.45, 1.45], animation: 'idle' }),
        makeObj('jupiter', 'Gas Giant Jupiter', 'space', [-8.5, 6.2, -9.5], { scale: [1.4, 1.4, 1.4], animation: 'idle' }),
        makeObj('mars', 'Red Planet Mars', 'space', [5.5, 3.6, 5.8], { scale: [1.15, 1.15, 1.15], animation: 'idle' }),
        makeObj('neptune', 'Ice Giant Neptune', 'space', [9.5, 6.8, -9.0], { scale: [1.25, 1.25, 1.25], animation: 'idle' }),
        makeObj('spiral_galaxy', 'Andromeda Galaxy', 'space', [-11, 10.5, -16], { scale: [2.2, 2.2, 2.2], animation: 'idle' }),
        makeObj('black_hole', 'Event Horizon', 'space', [11, 9.5, -16], { scale: [1.8, 1.8, 1.8], animation: 'idle' }),
        makeObj('rocket', 'Explorer Rocket', 'space', [-1.8, 1.5, 5.5], { rotation: [0.18, 0.4, -0.15], animation: 'fire_flicker' }),
        makeObj('astronaut', 'Spacewalker', 'characters', [1.8, 1.2, 5.2], { animation: 'wave' }),
        makeObj('stars', 'Star Cluster A', 'nature', [0, 11.5, -15], { scale: [2.4, 2.4, 2.4], animation: 'idle' }),
      ];

    case 'rpg_arena':
      return [
        makeObj('rpg_castle_tower', 'Castle Keep', 'gaming', [-6.5, 0, -9.5], { scale: [1.4, 1.4, 1.4], animation: 'none' }),
        makeObj('rpg_portal', 'Dungeon Warp Portal', 'gaming', [5.8, 0, -8.5], { scale: [1.35, 1.35, 1.35], rotation: [0, -0.35, 0], animation: 'idle' }),
        makeObj('rpg_chest', 'Boss Loot Chest', 'gaming', [0, 0, -4.5], { scale: [1.25, 1.25, 1.25], animation: 'none' }),
        makeObj('rpg_crystal', 'Mana Crystal A', 'gaming', [-3.8, 0, -5.2], { animation: 'none' }),
        makeObj('rpg_crystal', 'Mana Crystal B', 'gaming', [3.8, 0, -5.0], { material: { primaryColor: '#a855f7' }, animation: 'none' }),
        makeObj('rpg_sword', 'Hero Broadsword', 'gaming', [-1.8, 0, -1.8], { rotation: [0.22, 0.3, -0.18], animation: 'none' }),
        makeObj('rpg_staff', 'Wizard Staff', 'gaming', [2.2, 0, -1.6], { animation: 'idle' }),
        makeObj('rpg_potion', 'Elixir Flasks', 'gaming', [0.8, 0, -3.2], { animation: 'none' }),
        makeObj('dragon', 'Boss Dragon', 'dinosaurs', [0, 4.2, -11.5], { scale: [1.45, 1.45, 1.45], animation: 'fly', motionMode: 'fly_circle', motionRadius: 4.5 }),
        makeObj('blox_noob', 'Classic Blocky Noob', 'characters', [-2.6, 0, 1.6], { animation: 'wave' }),
        makeObj('voxel_miner', 'Pixel Miner', 'characters', [-0.4, 0, 2.0], { animation: 'walk' }),
        makeObj('blox_hero', 'Blocky Knight', 'characters', [1.8, 0, 1.5], { animation: 'talk' }),
        makeObj('voxel_creeper', 'Creeper Mob', 'characters', [3.8, 0, 0.8], { rotation: [0, -0.5, 0], animation: 'walk' }),
      ];

    case 'roblox_obby':
      return [
        makeObj('roblox_spawn_pad', 'SpawnLocation Pad', 'buildings', [0, 0, 4.5], { animation: 'idle' }),
        makeObj('roblox_obby_stage', 'Rainbow Obby Stage', 'buildings', [0, 0, -2.5], { scale: [1.3, 1.3, 1.3], animation: 'idle' }),
        makeObj('roblox_tycoon_plot', 'Tycoon Dropper Plot', 'buildings', [-7.2, 0, -3.5], { rotation: [0, 0.35, 0], animation: 'none' }),
        makeObj('roblox_island_cliff', 'Studded Cliff Plateau', 'nature', [7.5, 0, -6.5], { rotation: [0, -0.4, 0], animation: 'none' }),
        makeObj('roblox_stud_tree', 'Stud Tree L', 'nature', [-6.5, 0, 3.8], { animation: 'none' }),
        makeObj('roblox_stud_tree', 'Stud Tree R', 'nature', [7.2, 2.2, -6.2], { animation: 'none' }),
        makeObj('blox_noob', 'Classic Noob', 'characters', [-1.8, 0, 2.8], { animation: 'wave' }),
        makeObj('blox_obby_pro', 'Obby Speedrunner', 'characters', [-2.8, 0.55, -2.5], { animation: 'jump' }),
        makeObj('blox_police', 'Blox City Officer', 'characters', [2.2, 0, 2.6], { rotation: [0, -0.4, 0], animation: 'walk' }),
        makeObj('blox_cat_hoodie', 'Kitty Hoodie Avatar', 'characters', [4.2, 0, 1.0], { animation: 'dance' }),
        makeObj('blox_king', 'Blox Royal King', 'characters', [-4.6, 0, -1.2], { animation: 'wave' }),
      ];

    case 'minecraft_world':
      return [
        makeObj('voxel_village_house', 'Plains Villager Cottage', 'buildings', [-6.2, 0, -5.2], { rotation: [0, 0.3, 0], animation: 'none' }),
        makeObj('voxel_nether_portal', 'Obsidian Nether Portal', 'buildings', [6.5, 0, -6.8], { rotation: [0, -0.35, 0], animation: 'idle' }),
        makeObj('voxel_mountain_peak', 'Snowy Voxel Peak', 'nature', [-0.5, 0, -11.5], { scale: [1.6, 1.6, 1.6], animation: 'none' }),
        makeObj('voxel_terrain_chunk', 'Ore Biome Chunk', 'nature', [7.5, 0, 0.5], { animation: 'none' }),
        makeObj('voxel_pond_oasis', 'Voxel Water Oasis', 'nature', [1.2, 0, 3.8], { animation: 'water_flow' }),
        makeObj('voxel_oak_tree', 'Voxel Oak Tree', 'nature', [-9.5, 0, 1.2], { animation: 'none' }),
        makeObj('voxel_cherry_tree', 'Voxel Cherry Tree', 'nature', [4.5, 0, -1.8], { animation: 'none' }),
        makeObj('voxel_miner', 'Pixel Miner', 'characters', [-2.2, 0, 1.2], { animation: 'walk' }),
        makeObj('voxel_diamond_hero', 'Diamond Knight', 'characters', [0.2, 0, -1.5], { animation: 'idle' }),
        makeObj('voxel_villager', 'Plains Villager', 'characters', [-4.4, 0, -1.4], { animation: 'talk' }),
        makeObj('voxel_creeper', 'Creeper Mob', 'characters', [3.6, 0, -3.5], { rotation: [0, -0.6, 0], animation: 'walk' }),
        makeObj('voxel_enderman', 'Void Enderman', 'characters', [5.2, 0, -5.2], { animation: 'look_around' }),
      ];

    case 'voxel_sunset_valley':
      return [
        makeObj('voxel_mountain_peak', 'Sunset Ridge Peak L', 'nature', [-10.5, 0, -16.5], { scale: [2.4, 2.5, 2.4], animation: 'none' }),
        makeObj('voxel_mountain_peak', 'Sunset Ridge Peak R', 'nature', [1.5, 0, -18.0], { scale: [2.8, 3.0, 2.8], animation: 'none' }),
        makeObj('voxel_castle', 'Sunset Citadel Castle', 'buildings', [10.5, 0, -14.5], { scale: [1.55, 1.55, 1.55], rotation: [0, -0.35, 0], animation: 'none' }),
        makeObj('voxel_waterfall_cliff', 'Waterfall Canyon Cliff', 'nature', [-7.2, 0, -5.2], { scale: [1.35, 1.35, 1.35], rotation: [0, 0.3, 0], animation: 'water_flow' }),
        makeObj('voxel_ring_portal', 'Fiery Ember Ring Portal', 'buildings', [7.8, 0, -5.8], { scale: [1.15, 1.15, 1.15], rotation: [0, -0.45, 0], animation: 'idle' }),
        makeObj('voxel_village_house', 'Valley Cottage A', 'buildings', [-1.8, 0, -8.5], { scale: [1.05, 1.05, 1.05], animation: 'none' }),
        makeObj('voxel_village_house', 'Valley Cottage B', 'buildings', [3.5, 0, -9.2], { scale: [1.0, 1.0, 1.0], rotation: [0, -0.3, 0], animation: 'none' }),
        makeObj('voxel_oak_tree', 'Valley Oak L', 'nature', [-11.5, 0, 1.5], { animation: 'none' }),
        makeObj('voxel_oak_tree', 'Valley Oak R', 'nature', [11.0, 0, 0.8], { animation: 'none' }),
        makeObj('voxel_pond_oasis', 'Lower River Pool', 'nature', [-4.8, 0, 3.5], { animation: 'water_flow' }),
        makeObj('voxel_truck', 'Adventure Truck A', 'vehicles', [-0.6, 0, -3.5], { rotation: [0, 0.45, 0], animation: 'drive' }),
        makeObj('voxel_truck', 'Adventure Truck B', 'vehicles', [2.8, 0, -4.8], { material: { primaryColor: '#1d4ed8' }, rotation: [0, 0.25, 0], animation: 'idle' }),
        makeObj('blox_alex', 'Alex (Hero)', 'characters', [-1.6, 0, 2.2], { animation: 'wave' }),
        makeObj('blox_luna', 'Luna', 'characters', [0.2, 0, 2.4], { animation: 'talk' }),
        makeObj('blox_bolt', 'Bolt Robot', 'characters', [1.5, 0, 2.8], { animation: 'jump' }),
        makeObj('voxel_hoodie_hero', 'Winter Hoodie Hero', 'characters', [-3.1, 0, 1.4], { rotation: [0, 0.4, 0], animation: 'idle' }),
        makeObj('blox_the_admin', 'The Admin', 'characters', [5.8, 0, -2.5], { rotation: [0, -0.5, 0], animation: 'idle' }),
        makeObj('voxel_glow_sword', 'Glowing Pixel Sword', 'gaming', [-0.7, 0.4, 2.5], { rotation: [0.3, 0.2, -0.3], animation: 'none' }),
      ];

    case 'interior_home':
      return [
        makeObj('interior_living_room', 'Living Room Stage', 'buildings', [-3.6, 0, -2.0], { animation: 'none' }),
        makeObj('interior_kitchen', 'Modern Kitchen Stage', 'buildings', [3.6, 0, -2.0], { animation: 'none' }),
        makeObj('interior_bedroom', 'Bedroom Stage', 'buildings', [-3.6, 0, 4.2], { animation: 'none' }),
        makeObj('male', 'Dad', 'characters', [-4.6, 0.12, -1.6], { animation: 'talk' }),
        makeObj('female', 'Mom', 'characters', [3.8, 0.12, -1.1], { animation: 'wave' }),
        makeObj('child', 'Kid', 'characters', [-2.8, 0.12, 4.2], { animation: 'dance' }),
        makeObj('dog', 'Family Dog', 'animals', [-2.4, 0.12, -1.3], { animation: 'idle' }),
        makeObj('cat', 'House Cat', 'animals', [-4.9, 0.12, 3.4], { animation: 'sleep' }),
      ];

    case 'interior_school':
      return [
        makeObj('interior_classroom', 'Main Classroom Stage', 'buildings', [0, 0, 0], { scale: [1.15, 1.15, 1.15], animation: 'none' }),
        makeObj('school', 'School Exterior Building', 'buildings', [0, 0, -9.5], { scale: [1.3, 1.3, 1.3], animation: 'none' }),
        makeObj('teacher', 'Class Teacher', 'characters', [-1.8, 0.14, -1.3], { animation: 'talk' }),
        makeObj('blox_alex', 'Alex (Student)', 'characters', [-1.4, 0.14, 0.7], { rotation: [0, Math.PI, 0], animation: 'wave' }),
        makeObj('blox_luna', 'Luna (Student)', 'characters', [0.3, 0.14, 0.7], { rotation: [0, Math.PI, 0], animation: 'idle' }),
        makeObj('blox_bolt', 'Bolt (Class Robot)', 'characters', [1.9, 0.14, 2.3], { rotation: [0, Math.PI, 0], animation: 'jump' }),
        makeObj('child', 'Classmate', 'characters', [1.9, 0.14, 0.7], { rotation: [0, Math.PI, 0], animation: 'sit' }),
      ];

    case 'interior_office':
      return [
        makeObj('interior_office', 'Corporate Office Stage', 'buildings', [-3.8, 0, -1.5], { animation: 'none' }),
        makeObj('interior_tech_lab', 'R&D Tech Lab Stage', 'buildings', [3.8, 0, -1.5], { animation: 'idle' }),
        makeObj('interior_cafe', 'Lobby Coffee Shop', 'buildings', [0, 0, 5.2], { animation: 'none' }),
        makeObj('male', 'Software Lead', 'characters', [-5.8, 0.12, -1.6], { animation: 'talk' }),
        makeObj('female', 'Lab Director', 'characters', [2.4, 0.12, -1.2], { animation: 'wave' }),
        makeObj('robot', 'Lab Assistant Bot', 'characters', [4.6, 0.12, -0.8], { animation: 'idle' }),
      ];

    case 'scenic_wonders':
      return [
        makeObj('red_rock_mesa', 'Red Rock Canyon Mesa', 'nature', [-9.5, 0, -9.0], { scale: [1.25, 1.25, 1.25], animation: 'none' }),
        makeObj('terraced_waterfall_pool', 'Emerald Cascading Falls', 'nature', [0, 0, -9.5], { scale: [1.35, 1.35, 1.35], animation: 'water_flow' }),
        makeObj('crystal_cavern', 'Crystal Grotto Cavern', 'nature', [9.5, 0, -8.5], { scale: [1.2, 1.2, 1.2], animation: 'none' }),
        makeObj('floating_sky_island', 'Floating Sky Island', 'nature', [0, 2.8, -14.5], { scale: [1.3, 1.3, 1.3], animation: 'water_flow' }),
        makeObj('lavender_meadow', 'Lavender Valley Meadow', 'nature', [-8.5, 0, 1.5], { scale: [1.15, 1.15, 1.15], animation: 'wind_sway' }),
        makeObj('autumn_park_grove', 'Autumn Maple Grove', 'nature', [0, 0, 2.2], { scale: [1.15, 1.15, 1.15], animation: 'wind_sway' }),
        makeObj('frozen_glacier_lake', 'Frozen Glacier Lake', 'nature', [9.2, 0, 1.8], { scale: [1.15, 1.15, 1.15], animation: 'none' }),
        makeObj('coral_beach_cove', 'Coral Beach Cove', 'nature', [-4.5, 0, 9.5], { scale: [1.15, 1.15, 1.15], animation: 'water_flow' }),
        makeObj('blox_city_park', 'Blox Park Plaza', 'nature', [5.5, 0, 9.5], { scale: [1.05, 1.05, 1.05], animation: 'water_flow' }),
        makeObj('eagle', 'Canyon Eagle', 'animals', [0, 7.5, -4], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 6.0 }),
        makeObj('butterfly', 'Meadow Butterfly', 'animals', [-8.0, 1.4, 2.0], { animation: 'fly', motionMode: 'fly_circle', motionRadius: 1.5 }),
      ];
  }
}

export function createSceneFromPreset(
  id: string,
  name: string,
  preset: EnvironmentPresetId,
): SceneData {
  const meta = ENVIRONMENT_PRESETS.find((e) => e.id === preset) ?? ENVIRONMENT_PRESETS[0];
  const lighting = { ...LIGHTING_PRESETS[meta.defaultLighting] };
  if (preset === 'voxel_sunset_valley') {
    lighting.skyColor = '#d95b26';
    lighting.fogColor = '#f59e56';
    lighting.sunElevation = 11;
    lighting.sunAzimuth = 16;
    lighting.pointLightIntensity = 1.05;
  }
  return {
    id,
    name,
    environment: preset,
    duration: 16,
    objects: generateEnvironmentObjects(preset),
    lighting,
    camera: {
      mode: 'perspective_orbit',
      fov: 48,
      position: [13, 8.5, 17],
      target: [0, 1.6, 0],
      followTargetId: null,
      autoOrbitSpeed: 0.45,
      keyframes: [],
    },
  };
}
