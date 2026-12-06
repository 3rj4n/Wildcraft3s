import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { enableShadows } from '../engine/materials';
import {
  createBear,
  createElephant,
  createFox,
  createGiraffe,
  createLion,
  createMonkey,
  createTiger,
  createWolf,
  createZebra,
} from './animals/mammalsA';
import {
  createCat,
  createCow,
  createDeer,
  createDog,
  createHorse,
  createPig,
  createRabbit,
  createSheep,
} from './animals/mammalsB';
import {
  createButterfly,
  createChicken,
  createCrocodile,
  createDuck,
  createEagle,
  createFish,
  createOwl,
  createParrot,
  createPenguin,
  createSnake,
  createTurtle,
} from './animals/birdsAndReptiles';
import { EXTRA_ANIMAL_BUILDERS } from './animals/animalZooBuilder';
import {
  createAnkylosaurus,
  createBrachiosaurus,
  createDragon,
  createPteranodon,
  createStegosaurus,
  createTRex,
  createTriceratops,
  createVelociraptor,
} from './dinosaurs/dinosaursBuilder';
import { createHumanCharacter } from './characters/humanBuilder';
import {
  BLOCKY_BUILDERS,
  createBloxBuilder,
  createBloxHero,
  createBloxNoob,
  createVoxelCreeper,
  createVoxelEnderman,
  createVoxelMiner,
  createVoxelRanger,
  createVoxelZombie,
} from './characters/blockyBuilder';
import {
  createStoryAlex,
  createStoryBolt,
  createStoryLuna,
  createStoryTheAdmin,
  createVoxelHoodieHero,
} from './characters/storyHeroBuilder';
import {
  createVoxelCastle,
  createVoxelGlowSword,
  createVoxelRingPortal,
  createVoxelTruck,
  createVoxelWaterfallCliff,
} from './nature/voxelSunsetBuilder';
import {
  createRobloxBaseplate,
  createRobloxIslandCliff,
  createRobloxObbyStage,
  createRobloxSpawnPad,
  createRobloxStudTree,
  createRobloxTycoonPlot,
  createVoxelCherryTree,
  createVoxelMountainPeak,
  createVoxelNetherPortal,
  createVoxelOakTree,
  createVoxelPondOasis,
  createVoxelTerrainChunk,
  createVoxelVillageHouse,
} from './nature/blockyLandscapeBuilder';
import {
  createBush,
  createCloud,
  createFlowers,
  createGrassPatch,
  createHill,
  createLake,
  createMoon,
  createMountain,
  createOakTree,
  createPalmTree,
  createPineTree,
  createRiver,
  createRock,
  createSnowLandscape,
  createStars,
  createSun,
  createVolcano,
  createWaterfall,
} from './nature/natureBuilder';
import {
  createBambooGrove,
  createCactus,
  createCanyonStream,
  createMapleTree,
  createSakuraTree,
  createWillowTree,
  createWindingRiver,
  createZenPond,
} from './nature/landscapeBuilder';
import {
  createAutumnParkGrove,
  createBloxCityPark,
  createCoralBeachCove,
  createCrystalCavern,
  createFloatingSkyIsland,
  createFrozenGlacierLake,
  createLavenderMeadow,
  createLavaCaldera,
  createRedRockMesa,
  createTerracedWaterfallPool,
} from './nature/moreLandscapesBuilder';
import {
  createBarn,
  createBench,
  createBridge,
  createCampfire,
  createFence,
  createFurniture,
  createHouse,
  createRoad,
  createSchool,
  createShop,
  createSign,
  createStreetlight,
} from './buildings/buildingsBuilder';
import {
  createApartmentTower,
  createHospital,
  createHotelTower,
  createModernMall,
  createModernVilla,
  createObservationTower,
  createOfficeTower,
  createSkyscraper,
} from './buildings/modernBuildingsBuilder';
import {
  createInteriorBedroom,
  createInteriorCafe,
  createInteriorClassroom,
  createInteriorHospitalWard,
  createInteriorKitchen,
  createInteriorLivingRoom,
  createInteriorOffice,
  createInteriorTechLab,
} from './buildings/interiorsBuilder';
import { createBicycle, createCar, createTruck } from './vehicles/vehiclesBuilder';
import {
  createCruiserBike,
  createCyberTruck,
  createEvSuv,
  createMotorcycle,
  createScooter,
  createSportsCar,
} from './vehicles/modernVehiclesBuilder';
import {
  createBlackHole,
  createPlanetEarth,
  createPlanetJupiter,
  createPlanetMars,
  createPlanetNeptune,
  createPlanetSaturn,
  createSolarSystem,
  createSpaceRocket,
  createSpiralGalaxy,
} from './space/spaceBuilder';
import {
  createRpgAxe,
  createRpgBlaster,
  createRpgBow,
  createRpgCastleTower,
  createRpgChest,
  createRpgCrystal,
  createRpgHammer,
  createRpgKatana,
  createRpgPistol,
  createRpgPortal,
  createRpgPotion,
  createRpgRifle,
  createRpgShield,
  createRpgSniper,
  createRpgStaff,
  createRpgSword,
} from './gaming/rpgGearBuilder';
import {
  createPropAreaRug,
  createPropArmchair,
  createPropBed,
  createPropBookshelf,
  createPropCabinet,
  createPropCoffeeTable,
  createPropDesk,
  createPropDiningTable,
  createPropDoorFrame,
  createPropFloorLamp,
  createPropFridge,
  createPropOfficeChair,
  createPropPaintingEasel,
  createPropPcWorkstation,
  createPropPottedPlant,
  createPropRoundMirror,
  createPropSchoolLocker,
  createPropSofa,
  createPropStoveOven,
  createPropTableLamp,
  createPropTrashBin,
  createPropTvStand,
  createPropWallClock,
  createPropWallMirror,
  createPropWhiteboard,
  createPropWoodenChair,
  createShapeArch,
  createShapeCapsule,
  createShapeCone,
  createShapeCube,
  createShapeCylinder,
  createShapeDiamond,
  createShapeHeart,
  createShapePrism,
  createShapePyramid,
  createShapeSphere,
  createShapeStar,
  createShapeTorus,
} from './props/propsBuilder';
import { EXTRA_PROP_BUILDERS } from './props/morePropsBuilder';

const BUILDERS: Record<string, () => THREE.Group> = {
  // Animals
  lion: createLion,
  tiger: createTiger,
  elephant: createElephant,
  giraffe: createGiraffe,
  zebra: createZebra,
  monkey: createMonkey,
  bear: createBear,
  wolf: createWolf,
  fox: createFox,
  rabbit: createRabbit,
  deer: createDeer,
  horse: createHorse,
  cow: createCow,
  sheep: createSheep,
  pig: createPig,
  dog: createDog,
  cat: createCat,
  chicken: createChicken,
  duck: createDuck,
  penguin: createPenguin,
  eagle: createEagle,
  owl: createOwl,
  parrot: createParrot,
  crocodile: createCrocodile,
  turtle: createTurtle,
  snake: createSnake,
  fish: createFish,
  butterfly: createButterfly,
  ...EXTRA_ANIMAL_BUILDERS,

  // Characters
  male: () => createHumanCharacter('male'),
  female: () => createHumanCharacter('female'),
  child: () => createHumanCharacter('child'),
  old_man: () => createHumanCharacter('old_man'),
  old_woman: () => createHumanCharacter('old_woman'),
  stickman: () => createHumanCharacter('stickman'),
  explorer: () => createHumanCharacter('explorer'),
  farmer: () => createHumanCharacter('farmer'),
  teacher: () => createHumanCharacter('teacher'),
  superhero: () => createHumanCharacter('superhero'),
  robot: () => createHumanCharacter('robot'),
  astronaut: () => createHumanCharacter('astronaut'),
  knight: () => createHumanCharacter('knight'),
  wizard: () => createHumanCharacter('wizard'),
  pirate: () => createHumanCharacter('pirate'),
  ninja: () => createHumanCharacter('ninja'),
  alien: () => createHumanCharacter('alien'),
  blox_noob: createBloxNoob,
  blox_hero: createBloxHero,
  blox_builder: createBloxBuilder,
  voxel_miner: createVoxelMiner,
  voxel_ranger: createVoxelRanger,
  voxel_creeper: createVoxelCreeper,
  voxel_enderman: createVoxelEnderman,
  voxel_zombie: createVoxelZombie,
  blox_alex: createStoryAlex,
  blox_luna: createStoryLuna,
  blox_bolt: createStoryBolt,
  blox_the_admin: createStoryTheAdmin,
  voxel_hoodie_hero: createVoxelHoodieHero,
  ...BLOCKY_BUILDERS,

  // Dinosaurs & Prehistoric / Mythical Creatures
  trex: createTRex,
  triceratops: createTriceratops,
  brachiosaurus: createBrachiosaurus,
  stegosaurus: createStegosaurus,
  velociraptor: createVelociraptor,
  ankylosaurus: createAnkylosaurus,
  pteranodon: createPteranodon,
  dragon: createDragon,

  // Nature & Environment
  palm_tree: createPalmTree,
  pine_tree: createPineTree,
  oak_tree: createOakTree,
  bush: createBush,
  flowers: createFlowers,
  grass_patch: createGrassPatch,
  rock: createRock,
  mountain: createMountain,
  hill: createHill,
  waterfall: createWaterfall,
  river: createRiver,
  lake: createLake,
  cloud: createCloud,
  sun: createSun,
  moon: createMoon,
  stars: createStars,
  volcano: createVolcano,
  snow_landscape: createSnowLandscape,
  sakura_tree: createSakuraTree,
  willow_tree: createWillowTree,
  maple_tree: createMapleTree,
  bamboo_grove: createBambooGrove,
  cactus: createCactus,
  zen_pond: createZenPond,
  winding_river: createWindingRiver,
  canyon_stream: createCanyonStream,
  roblox_baseplate: createRobloxBaseplate,
  roblox_obby_stage: createRobloxObbyStage,
  roblox_spawn_pad: createRobloxSpawnPad,
  roblox_island_cliff: createRobloxIslandCliff,
  roblox_tycoon_plot: createRobloxTycoonPlot,
  roblox_stud_tree: createRobloxStudTree,
  voxel_terrain_chunk: createVoxelTerrainChunk,
  voxel_oak_tree: createVoxelOakTree,
  voxel_cherry_tree: createVoxelCherryTree,
  voxel_village_house: createVoxelVillageHouse,
  voxel_nether_portal: createVoxelNetherPortal,
  voxel_mountain_peak: createVoxelMountainPeak,
  voxel_pond_oasis: createVoxelPondOasis,
  voxel_waterfall_cliff: createVoxelWaterfallCliff,
  voxel_ring_portal: createVoxelRingPortal,
  voxel_castle: createVoxelCastle,
  voxel_truck: createVoxelTruck,
  voxel_glow_sword: createVoxelGlowSword,
  red_rock_mesa: createRedRockMesa,
  coral_beach_cove: createCoralBeachCove,
  crystal_cavern: createCrystalCavern,
  frozen_glacier_lake: createFrozenGlacierLake,
  autumn_park_grove: createAutumnParkGrove,
  terraced_waterfall_pool: createTerracedWaterfallPool,
  lavender_meadow: createLavenderMeadow,
  floating_sky_island: createFloatingSkyIsland,
  lava_caldera: createLavaCaldera,
  blox_city_park: createBloxCityPark,

  // Buildings & Objects
  house: createHouse,
  barn: createBarn,
  school: createSchool,
  shop: createShop,
  skyscraper: createSkyscraper,
  office_tower: createOfficeTower,
  apartment_tower: createApartmentTower,
  modern_mall: createModernMall,
  hospital: createHospital,
  hotel_tower: createHotelTower,
  modern_villa: createModernVilla,
  observatory_tower: createObservationTower,
  interior_living_room: createInteriorLivingRoom,
  interior_kitchen: createInteriorKitchen,
  interior_bedroom: createInteriorBedroom,
  interior_classroom: createInteriorClassroom,
  interior_office: createInteriorOffice,
  interior_cafe: createInteriorCafe,
  interior_hospital_ward: createInteriorHospitalWard,
  interior_tech_lab: createInteriorTechLab,
  bridge: createBridge,
  road: createRoad,
  bench: createBench,
  fence: createFence,
  streetlight: createStreetlight,
  furniture: createFurniture,
  sign: createSign,
  campfire: createCampfire,

  // Vehicles
  car: createCar,
  truck: createTruck,
  bicycle: createBicycle,
  sports_car: createSportsCar,
  ev_suv: createEvSuv,
  cyber_truck: createCyberTruck,
  motorcycle: createMotorcycle,
  cruiser_bike: createCruiserBike,
  scooter: createScooter,

  // Space & Universe
  solar_system: createSolarSystem,
  earth: createPlanetEarth,
  saturn: createPlanetSaturn,
  mars: createPlanetMars,
  jupiter: createPlanetJupiter,
  neptune: createPlanetNeptune,
  spiral_galaxy: createSpiralGalaxy,
  black_hole: createBlackHole,
  rocket: createSpaceRocket,

  // Gaming & RPG Gear
  rpg_sword: createRpgSword,
  rpg_katana: createRpgKatana,
  rpg_axe: createRpgAxe,
  rpg_hammer: createRpgHammer,
  rpg_bow: createRpgBow,
  rpg_staff: createRpgStaff,
  rpg_shield: createRpgShield,
  rpg_pistol: createRpgPistol,
  rpg_rifle: createRpgRifle,
  rpg_sniper: createRpgSniper,
  rpg_blaster: createRpgBlaster,
  rpg_potion: createRpgPotion,
  rpg_chest: createRpgChest,
  rpg_crystal: createRpgCrystal,
  rpg_portal: createRpgPortal,
  rpg_castle_tower: createRpgCastleTower,

  // Props & 3D Shapes
  prop_dining_table: createPropDiningTable,
  prop_wooden_chair: createPropWoodenChair,
  prop_office_chair: createPropOfficeChair,
  prop_sofa: createPropSofa,
  prop_armchair: createPropArmchair,
  prop_desk: createPropDesk,
  prop_bed: createPropBed,
  prop_bookshelf: createPropBookshelf,
  prop_cabinet: createPropCabinet,
  prop_coffee_table: createPropCoffeeTable,
  prop_wall_mirror: createPropWallMirror,
  prop_round_mirror: createPropRoundMirror,
  prop_floor_lamp: createPropFloorLamp,
  prop_table_lamp: createPropTableLamp,
  prop_wall_clock: createPropWallClock,
  prop_potted_plant: createPropPottedPlant,
  prop_area_rug: createPropAreaRug,
  prop_painting_easel: createPropPaintingEasel,
  prop_tv_stand: createPropTvStand,
  prop_pc_workstation: createPropPcWorkstation,
  prop_whiteboard: createPropWhiteboard,
  prop_school_locker: createPropSchoolLocker,
  prop_fridge: createPropFridge,
  prop_stove_oven: createPropStoveOven,
  prop_door_frame: createPropDoorFrame,
  prop_trash_bin: createPropTrashBin,
  shape_cube: createShapeCube,
  shape_sphere: createShapeSphere,
  shape_cylinder: createShapeCylinder,
  shape_cone: createShapeCone,
  shape_pyramid: createShapePyramid,
  shape_torus: createShapeTorus,
  shape_prism: createShapePrism,
  shape_capsule: createShapeCapsule,
  shape_arch: createShapeArch,
  shape_star: createShapeStar,
  shape_diamond: createShapeDiamond,
  shape_heart: createShapeHeart,
  ...EXTRA_PROP_BUILDERS,
};

export function buildProceduralAsset(assetId: string): THREE.Group {
  const builder = BUILDERS[assetId];
  if (builder) {
    return builder();
  }
  // Fallback composite group if unknown ID
  return createRock();
}

const gltfLoader = new GLTFLoader();
const objLoader = new OBJLoader();

export async function loadExternalModel(
  url: string,
  format: 'glb' | 'gltf' | 'obj',
): Promise<{ group: THREE.Group; animations: THREE.AnimationClip[] }> {
  if (format === 'obj') {
    const obj = await new Promise<THREE.Group>((resolve, reject) => {
      objLoader.load(url, resolve, undefined, reject);
    });
    normalizeImportedGroup(obj);
    return { group: obj, animations: [] };
  }

  const gltf = await new Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }>(
    (resolve, reject) => {
      gltfLoader.load(url, (res) => resolve(res), undefined, reject);
    },
  );
  normalizeImportedGroup(gltf.scene);
  return { group: gltf.scene, animations: gltf.animations || [] };
}

function normalizeImportedGroup(group: THREE.Group) {
  enableShadows(group, true, true);
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const targetScale = 2.0 / maxDim;
  group.scale.multiplyScalar(targetScale);

  group.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(group);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  group.children.forEach((c) => {
    c.position.x -= scaledCenter.x;
    c.position.z -= scaledCenter.z;
    c.position.y -= scaledBox.min.y;
  });
}
