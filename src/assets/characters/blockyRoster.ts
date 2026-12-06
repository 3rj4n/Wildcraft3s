import { PixelFaceSpec, RobloxExpression } from '../../engine/textures';
import { AnimationPreset, AssetDefinition } from '../../types/studio';

export type BlockyAccessory =
  | 'none'
  | 'hardhat'
  | 'knight_crest'
  | 'ginger_ponytail'
  | 'crown'
  | 'tophat'
  | 'wizard_hat'
  | 'pirate_hat'
  | 'headphones'
  | 'hood'
  | 'halo'
  | 'horns'
  | 'cat_ears'
  | 'bunny_ears'
  | 'cape'
  | 'wings'
  | 'elytra'
  | 'jetpack'
  | 'backpack'
  | 'sword_back'
  | 'pickaxe_back'
  | 'helmet_visor'
  | 'golem_shoulders'
  | 'villager_hat'
  | 'witch_hat'
  | 'santa_hat'
  | 'chef_hat'
  | 'police_cap'
  | 'sunglasses'
  | 'fedora'
  | 'samurai_helm'
  | 'beanie'
  | 'crown_cape'
  | 'antlers'
  | 'antenna';

export interface BlockyCharacterSpec {
  id: string;
  name: string;
  brand: 'roblox' | 'minecraft';
  theme: string;
  skin: string;
  torso: string;
  arm: string;
  leg: string;
  shoe?: string;
  hair?: string;
  accent: string;
  accessory: BlockyAccessory;
  rblxExpr?: RobloxExpression;
  pixelFace?: Omit<PixelFaceSpec, 'key' | 'skin'>;
  variant?: 'biped' | 'creeper_quad';
  creeperPalette?: string[];
  slimLimbs?: boolean;
  heightScale?: number;
  defaultAnimation?: AnimationPreset;
}

const SKIN_FAIR = '#fde68a';
const SKIN_CLASSIC = '#facc15';
const SKIN_LIGHT = '#f5d0b5';
const SKIN_TAN = '#d49a6a';
const SKIN_DEEP = '#8d5524';
const SKIN_PALE = '#f1f5f9';

function rblx(
  id: string,
  name: string,
  theme: string,
  torso: string,
  arm: string,
  leg: string,
  accent: string,
  opts: Partial<BlockyCharacterSpec> = {},
): BlockyCharacterSpec {
  return {
    id,
    name,
    brand: 'roblox',
    theme,
    skin: opts.skin ?? SKIN_CLASSIC,
    torso,
    arm,
    leg,
    shoe: opts.shoe ?? leg,
    hair: opts.hair ?? accent,
    accent,
    accessory: opts.accessory ?? 'none',
    rblxExpr: opts.rblxExpr ?? 'classic',
    slimLimbs: opts.slimLimbs,
    heightScale: opts.heightScale,
    defaultAnimation: opts.defaultAnimation ?? 'idle',
  };
}

function vox(
  id: string,
  name: string,
  theme: string,
  torso: string,
  arm: string,
  leg: string,
  accent: string,
  opts: Partial<BlockyCharacterSpec> & {
    eyeColor?: string;
    hairStyle?: PixelFaceSpec['hairStyle'];
    sclera?: string;
    beard?: string;
    mouth?: string;
  } = {},
): BlockyCharacterSpec {
  return {
    id,
    name,
    brand: 'minecraft',
    theme,
    skin: opts.skin ?? SKIN_TAN,
    torso,
    arm,
    leg,
    shoe: opts.shoe ?? '#334155',
    hair: opts.hair ?? accent,
    accent,
    accessory: opts.accessory ?? 'none',
    variant: opts.variant ?? 'biped',
    creeperPalette: opts.creeperPalette,
    slimLimbs: opts.slimLimbs,
    heightScale: opts.heightScale,
    defaultAnimation: opts.defaultAnimation ?? 'walk',
    pixelFace: {
      hair: opts.hair ?? '#3e2723',
      hairStyle: opts.hairStyle ?? 'short',
      eyeColor: opts.eyeColor ?? '#1d4ed8',
      sclera: opts.sclera ?? '#ffffff',
      beard: opts.beard,
      mouth: opts.mouth,
    },
  };
}

export const BLOCKY_ROSTER: BlockyCharacterSpec[] = [
  // ======================== ROBLOX-STYLE CHARACTERS (108) ========================
  // Classic & Starter Avatars (10)
  rblx('blox_guest', 'Blox Classic Guest', 'Classic', '#18181b', '#f8fafc', '#18181b', '#ef4444', { skin: '#f8fafc', accessory: 'police_cap', rblxExpr: 'classic', defaultAnimation: 'wave' }),
  rblx('blox_bacon', 'Blox Bacon Hair', 'Classic', '#334155', SKIN_LIGHT, '#1e3a8a', '#78350f', { skin: SKIN_LIGHT, accessory: 'beanie', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_acorn', 'Blox Acorn Hair', 'Classic', '#ec4899', SKIN_LIGHT, '#334155', '#92400e', { skin: SKIN_LIGHT, accessory: 'ginger_ponytail', slimLimbs: true, rblxExpr: 'happy', defaultAnimation: 'dance' }),
  rblx('blox_stud_king', 'Blox Stud King', 'Classic', '#eab308', '#facc15', '#1d4ed8', '#ef4444', { accessory: 'crown_cape', rblxExpr: 'happy', defaultAnimation: 'wave' }),
  rblx('blox_brick_champ', 'Blox Brick Champion', 'Classic', '#dc2626', '#facc15', '#2563eb', '#facc15', { accessory: 'headphones', rblxExpr: 'cool', defaultAnimation: 'jump' }),
  rblx('blox_retro_06', 'Blox Retro 2006', 'Classic', '#16a34a', '#facc15', '#0284c7', '#facc15', { accessory: 'tophat', rblxExpr: 'classic', defaultAnimation: 'idle' }),
  rblx('blox_neon_noob', 'Blox Neon Noob', 'Classic', '#06b6d4', '#fde047', '#a3e635', '#f43f5e', { skin: '#fde047', accessory: 'sunglasses', rblxExpr: 'cool', defaultAnimation: 'dance' }),
  rblx('blox_golden_noob', 'Blox Golden Noob', 'Classic', '#f59e0b', '#fbbf24', '#d97706', '#fef08a', { skin: '#fef08a', accessory: 'crown', rblxExpr: 'happy', defaultAnimation: 'wave' }),
  rblx('blox_shadow_noob', 'Blox Shadow Noob', 'Classic', '#1e293b', '#334155', '#0f172a', '#a855f7', { skin: '#475569', accessory: 'hood', rblxExpr: 'angry', defaultAnimation: 'run' }),
  rblx('blox_rainbow_noob', 'Blox Rainbow Noob', 'Classic', '#f43f5e', '#38bdf8', '#22c55e', '#facc15', { accessory: 'backpack', rblxExpr: 'happy', defaultAnimation: 'dance' }),

  // City & Everyday Jobs (14)
  rblx('blox_police', 'Blox City Officer', 'City Jobs', '#1d4ed8', '#1e3a8a', '#0f172a', '#facc15', { skin: SKIN_LIGHT, accessory: 'police_cap', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_swat', 'Blox Tactical SWAT', 'City Jobs', '#18181b', '#27272a', '#09090b', '#38bdf8', { skin: SKIN_LIGHT, accessory: 'helmet_visor', rblxExpr: 'visor', defaultAnimation: 'run' }),
  rblx('blox_firefighter', 'Blox Firefighter', 'City Jobs', '#dc2626', '#b91c1c', '#991b1b', '#facc15', { skin: SKIN_TAN, accessory: 'hardhat', rblxExpr: 'angry', defaultAnimation: 'run' }),
  rblx('blox_doctor', 'Blox City Doctor', 'City Jobs', '#f8fafc', '#f8fafc', '#0284c7', '#ef4444', { skin: SKIN_LIGHT, accessory: 'sunglasses', rblxExpr: 'classic', defaultAnimation: 'talk' }),
  rblx('blox_surgeon', 'Blox Scrubs Medic', 'City Jobs', '#0d9488', '#14b8a6', '#0f766e', '#f8fafc', { skin: SKIN_DEEP, accessory: 'beanie', rblxExpr: 'mask', defaultAnimation: 'walk' }),
  rblx('blox_chef', 'Blox Master Chef', 'City Jobs', '#f8fafc', '#f1f5f9', '#1e293b', '#f8fafc', { skin: SKIN_LIGHT, accessory: 'chef_hat', rblxExpr: 'beard', defaultAnimation: 'talk' }),
  rblx('blox_baker', 'Blox Pastry Baker', 'City Jobs', '#fda4af', '#f8fafc', '#475569', '#f43f5e', { skin: SKIN_FAIR, accessory: 'chef_hat', slimLimbs: true, rblxExpr: 'happy', defaultAnimation: 'wave' }),
  rblx('blox_pilot', 'Blox Airline Pilot', 'City Jobs', '#0f172a', '#1e293b', '#0f172a', '#eab308', { skin: SKIN_LIGHT, accessory: 'police_cap', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_captain', 'Blox Harbor Captain', 'City Jobs', '#f8fafc', '#1e3a8a', '#f8fafc', '#eab308', { skin: SKIN_TAN, accessory: 'police_cap', rblxExpr: 'beard', defaultAnimation: 'wave' }),
  rblx('blox_astronaut', 'Blox Space Explorer', 'City Jobs', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#f97316', { skin: SKIN_LIGHT, accessory: 'jetpack', rblxExpr: 'visor', defaultAnimation: 'jump' }),
  rblx('blox_detective', 'Blox Noir Detective', 'City Jobs', '#78350f', '#92400e', '#451a03', '#facc15', { skin: SKIN_LIGHT, accessory: 'fedora', rblxExpr: 'cool', defaultAnimation: 'talk' }),
  rblx('blox_mechanic', 'Blox Pit Mechanic', 'City Jobs', '#1e40af', '#1d4ed8', '#1e3a8a', '#f97316', { skin: SKIN_TAN, accessory: 'hardhat', rblxExpr: 'wink', defaultAnimation: 'idle' }),
  rblx('blox_farmer', 'Blox Ranch Farmer', 'City Jobs', '#2563eb', '#dc2626', '#1e3a8a', '#eab308', { skin: SKIN_LIGHT, accessory: 'villager_hat', rblxExpr: 'happy', defaultAnimation: 'walk' }),
  rblx('blox_scientist', 'Blox Lab Scientist', 'City Jobs', '#f8fafc', '#f1f5f9', '#334155', '#22d3ee', { skin: SKIN_DEEP, accessory: 'sunglasses', rblxExpr: 'classic', defaultAnimation: 'talk' }),

  // Obby, Parkour & Gamers (12)
  rblx('blox_obby_pro', 'Blox Obby Runner', 'Obby & Gamers', '#0ea5e9', '#38bdf8', '#0f172a', '#facc15', { skin: SKIN_LIGHT, accessory: 'headphones', rblxExpr: 'cool', defaultAnimation: 'run' }),
  rblx('blox_speedrunner', 'Blox Speedrunner', 'Obby & Gamers', '#10b981', '#059669', '#064e3b', '#fde047', { skin: SKIN_LIGHT, accessory: 'hood', rblxExpr: 'happy', defaultAnimation: 'run' }),
  rblx('blox_parkour_girl', 'Blox Parkour Ace', 'Obby & Gamers', '#f43f5e', '#fb7185', '#1e293b', '#fef08a', { skin: SKIN_FAIR, accessory: 'ginger_ponytail', slimLimbs: true, rblxExpr: 'wink', defaultAnimation: 'jump' }),
  rblx('blox_streamer', 'Blox Pro Streamer', 'Obby & Gamers', '#7c3aed', '#8b5cf6', '#18181b', '#ec4899', { skin: SKIN_LIGHT, accessory: 'headphones', rblxExpr: 'happy', defaultAnimation: 'talk' }),
  rblx('blox_esports', 'Blox Esports Champ', 'Obby & Gamers', '#dc2626', '#18181b', '#09090b', '#facc15', { skin: SKIN_TAN, accessory: 'headphones', rblxExpr: 'cool', defaultAnimation: 'dance' }),
  rblx('blox_dj_beats', 'Blox Neon DJ', 'Obby & Gamers', '#0f172a', '#38bdf8', '#1e293b', '#22d3ee', { skin: SKIN_DEEP, accessory: 'headphones', rblxExpr: 'visor', defaultAnimation: 'dance' }),
  rblx('blox_skater', 'Blox Street Skater', 'Obby & Gamers', '#f97316', SKIN_LIGHT, '#334155', '#ef4444', { skin: SKIN_LIGHT, accessory: 'beanie', rblxExpr: 'cool', defaultAnimation: 'jump' }),
  rblx('blox_breakdancer', 'Blox Breakdancer', 'Obby & Gamers', '#eab308', '#18181b', '#0f172a', '#22c55e', { skin: SKIN_DEEP, accessory: 'sunglasses', rblxExpr: 'happy', defaultAnimation: 'dance' }),
  rblx('blox_arcade', 'Blox Arcade Kid', 'Obby & Gamers', '#ec4899', '#a855f7', '#312e81', '#22d3ee', { skin: SKIN_FAIR, accessory: 'backpack', rblxExpr: 'happy', defaultAnimation: 'jump' }),
  rblx('blox_tycoon_ceo', 'Blox Tycoon Mogul', 'Obby & Gamers', '#0f172a', '#1e293b', '#0f172a', '#22c55e', { skin: SKIN_LIGHT, accessory: 'tophat', rblxExpr: 'cool', defaultAnimation: 'talk' }),
  rblx('blox_vip', 'Blox VIP Gold', 'Obby & Gamers', '#eab308', '#facc15', '#18181b', '#fef08a', { skin: SKIN_LIGHT, accessory: 'sunglasses', rblxExpr: 'cool', defaultAnimation: 'dance' }),
  rblx('blox_admin', 'Blox Server Admin', 'Obby & Gamers', '#dc2626', '#0f172a', '#18181b', '#38bdf8', { skin: SKIN_CLASSIC, accessory: 'crown_cape', rblxExpr: 'cyber', defaultAnimation: 'wave' }),

  // Knights, Fantasy & Magic (14)
  rblx('blox_paladin', 'Blox Light Paladin', 'Fantasy', '#e2e8f0', '#cbd5e1', '#94a3b8', '#eab308', { skin: SKIN_LIGHT, accessory: 'knight_crest', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_dark_knight', 'Blox Dark Knight', 'Fantasy', '#1e293b', '#334155', '#0f172a', '#ef4444', { skin: '#475569', accessory: 'horns', rblxExpr: 'angry', defaultAnimation: 'walk' }),
  rblx('blox_gold_knight', 'Blox Royal Knight', 'Fantasy', '#eab308', '#f59e0b', '#b45309', '#fef08a', { skin: SKIN_LIGHT, accessory: 'knight_crest', rblxExpr: 'cool', defaultAnimation: 'idle' }),
  rblx('blox_frost_knight', 'Blox Frost Knight', 'Fantasy', '#38bdf8', '#0284c7', '#1e3a8a', '#bae6fd', { skin: SKIN_PALE, accessory: 'knight_crest', rblxExpr: 'angry', defaultAnimation: 'walk' }),
  rblx('blox_crimson_guard', 'Blox Crimson Guard', 'Fantasy', '#991b1b', '#dc2626', '#450a0a', '#facc15', { skin: SKIN_TAN, accessory: 'sword_back', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_wizard', 'Blox Star Wizard', 'Fantasy', '#312e81', '#4338ca', '#1e1b4b', '#fbbf24', { skin: SKIN_LIGHT, accessory: 'wizard_hat', rblxExpr: 'beard', defaultAnimation: 'talk' }),
  rblx('blox_archmage', 'Blox Arcane Archmage', 'Fantasy', '#6b21a8', '#7e22ce', '#3b0764', '#38bdf8', { skin: SKIN_PALE, accessory: 'wizard_hat', rblxExpr: 'cool', defaultAnimation: 'talk' }),
  rblx('blox_witch', 'Blox Hex Witch', 'Fantasy', '#581c87', '#7c3aed', '#1e1b4b', '#a3e635', { skin: '#bef264', accessory: 'witch_hat', slimLimbs: true, rblxExpr: 'wink', defaultAnimation: 'dance' }),
  rblx('blox_necromancer', 'Blox Shadow Mage', 'Fantasy', '#09090b', '#18181b', '#09090b', '#22c55e', { skin: '#cbd5e1', accessory: 'hood', rblxExpr: 'skeleton', defaultAnimation: 'idle' }),
  rblx('blox_druid', 'Blox Forest Druid', 'Fantasy', '#15803d', '#166534', '#78350f', '#4ade80', { skin: SKIN_TAN, accessory: 'antlers', rblxExpr: 'classic', defaultAnimation: 'idle' }),
  rblx('blox_elf_archer', 'Blox Elven Archer', 'Fantasy', '#16a34a', '#22c55e', '#78350f', '#fde047', { skin: SKIN_FAIR, accessory: 'cape', slimLimbs: true, rblxExpr: 'wink', defaultAnimation: 'run' }),
  rblx('blox_dwarf_smith', 'Blox Forge Smith', 'Fantasy', '#78350f', '#92400e', '#451a03', '#f97316', { skin: SKIN_TAN, accessory: 'pickaxe_back', heightScale: 0.86, rblxExpr: 'beard', defaultAnimation: 'idle' }),
  rblx('blox_valkyrie', 'Blox Sky Valkyrie', 'Fantasy', '#f8fafc', '#38bdf8', '#0284c7', '#facc15', { skin: SKIN_FAIR, accessory: 'wings', slimLimbs: true, rblxExpr: 'cool', defaultAnimation: 'jump' }),
  rblx('blox_dragon_tamer', 'Blox Dragon Knight', 'Fantasy', '#b91c1c', '#ea580c', '#18181b', '#facc15', { skin: SKIN_TAN, accessory: 'wings', rblxExpr: 'angry', defaultAnimation: 'run' }),

  // Pirates, Samurai & Ninjas (12)
  rblx('blox_pirate_cap', 'Blox Pirate Captain', 'Adventure', '#991b1b', '#f8fafc', '#1e293b', '#facc15', { skin: SKIN_TAN, accessory: 'pirate_hat', rblxExpr: 'beard', defaultAnimation: 'wave' }),
  rblx('blox_corsair', 'Blox Sea Corsair', 'Adventure', '#0f766e', '#f8fafc', '#334155', '#f59e0b', { skin: SKIN_LIGHT, accessory: 'pirate_hat', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_buccaneer', 'Blox Deck Swashbuckler', 'Adventure', '#7c2d12', SKIN_TAN, '#1e293b', '#ef4444', { skin: SKIN_TAN, accessory: 'sword_back', rblxExpr: 'angry', defaultAnimation: 'run' }),
  rblx('blox_samurai_red', 'Blox Crimson Samurai', 'Adventure', '#b91c1c', '#18181b', '#18181b', '#eab308', { skin: SKIN_LIGHT, accessory: 'samurai_helm', rblxExpr: 'angry', defaultAnimation: 'idle' }),
  rblx('blox_shogun', 'Blox Golden Shogun', 'Adventure', '#0f172a', '#eab308', '#1e293b', '#facc15', { skin: SKIN_TAN, accessory: 'samurai_helm', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_ronin', 'Blox Wandering Ronin', 'Adventure', '#334155', '#475569', '#1e293b', '#38bdf8', { skin: SKIN_LIGHT, accessory: 'sword_back', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_ninja_shadow', 'Blox Shadow Ninja', 'Adventure', '#09090b', '#18181b', '#09090b', '#ef4444', { skin: SKIN_LIGHT, accessory: 'hood', rblxExpr: 'mask', defaultAnimation: 'run' }),
  rblx('blox_ninja_ice', 'Blox Frost Ninja', 'Adventure', '#0369a1', '#0284c7', '#0f172a', '#38bdf8', { skin: SKIN_PALE, accessory: 'sword_back', rblxExpr: 'mask', defaultAnimation: 'run' }),
  rblx('blox_ninja_fire', 'Blox Flame Ninja', 'Adventure', '#dc2626', '#b91c1c', '#18181b', '#f97316', { skin: SKIN_TAN, accessory: 'sword_back', rblxExpr: 'mask', defaultAnimation: 'run' }),
  rblx('blox_ninja_jade', 'Blox Jade Ninja', 'Adventure', '#15803d', '#16a34a', '#0f172a', '#4ade80', { skin: SKIN_LIGHT, accessory: 'hood', rblxExpr: 'mask', defaultAnimation: 'jump' }),
  rblx('blox_shinobi', 'Blox Cyber Shinobi', 'Adventure', '#1e1b4b', '#312e81', '#09090b', '#e879f9', { skin: '#cbd5e1', accessory: 'sword_back', rblxExpr: 'cyber', defaultAnimation: 'run' }),
  rblx('blox_monk', 'Blox Temple Monk', 'Adventure', '#ea580c', SKIN_TAN, '#9a3412', '#facc15', { skin: SKIN_TAN, accessory: 'halo', rblxExpr: 'classic', defaultAnimation: 'idle' }),

  // Sci-Fi & Cyberpunk (12)
  rblx('blox_cyborg', 'Blox Steel Cyborg', 'Sci-Fi', '#64748b', '#94a3b8', '#334155', '#38bdf8', { skin: '#94a3b8', accessory: 'helmet_visor', rblxExpr: 'cyber', defaultAnimation: 'walk' }),
  rblx('blox_mech_pilot', 'Blox Mech Pilot', 'Sci-Fi', '#f97316', '#f8fafc', '#1e293b', '#38bdf8', { skin: SKIN_LIGHT, accessory: 'helmet_visor', rblxExpr: 'visor', defaultAnimation: 'run' }),
  rblx('blox_cyber_punk', 'Blox Neon Runner', 'Sci-Fi', '#18181b', '#ec4899', '#0f172a', '#22d3ee', { skin: SKIN_LIGHT, accessory: 'sunglasses', rblxExpr: 'cyber', defaultAnimation: 'dance' }),
  rblx('blox_hacker', 'Blox Matrix Hacker', 'Sci-Fi', '#09090b', '#18181b', '#09090b', '#22c55e', { skin: '#e2e8f0', accessory: 'hood', rblxExpr: 'cyber', defaultAnimation: 'talk' }),
  rblx('blox_holo_agent', 'Blox Holo Agent', 'Sci-Fi', '#0284c7', '#0369a1', '#0f172a', '#67e8f9', { skin: SKIN_LIGHT, accessory: 'sunglasses', rblxExpr: 'visor', defaultAnimation: 'walk' }),
  rblx('blox_star_trooper', 'Blox Star Trooper', 'Sci-Fi', '#f8fafc', '#e2e8f0', '#f8fafc', '#0f172a', { skin: '#f8fafc', accessory: 'helmet_visor', rblxExpr: 'visor', defaultAnimation: 'walk' }),
  rblx('blox_android', 'Blox White Android', 'Sci-Fi', '#f1f5f9', '#cbd5e1', '#e2e8f0', '#22d3ee', { skin: '#f8fafc', accessory: 'antenna', rblxExpr: 'cyber', defaultAnimation: 'walk' }),
  rblx('blox_synth', 'Blox Synthwave Bot', 'Sci-Fi', '#6d28d9', '#ec4899', '#312e81', '#f472b6', { skin: '#a855f7', accessory: 'headphones', rblxExpr: 'visor', defaultAnimation: 'dance' }),
  rblx('blox_plasma_guard', 'Blox Plasma Guard', 'Sci-Fi', '#1e293b', '#0ea5e9', '#0f172a', '#38bdf8', { skin: '#334155', accessory: 'jetpack', rblxExpr: 'cyber', defaultAnimation: 'idle' }),
  rblx('blox_void_ranger', 'Blox Void Ranger', 'Sci-Fi', '#3b0764', '#581c87', '#1e1b4b', '#d946ef', { skin: '#18181b', accessory: 'cape', rblxExpr: 'visor', defaultAnimation: 'run' }),
  rblx('blox_quantum', 'Blox Quantum Jumper', 'Sci-Fi', '#0f766e', '#14b8a6', '#134e4a', '#5eead4', { skin: SKIN_LIGHT, accessory: 'jetpack', rblxExpr: 'visor', defaultAnimation: 'jump' }),
  rblx('blox_mecha_bot', 'Blox Titan Mech', 'Sci-Fi', '#dc2626', '#64748b', '#475569', '#facc15', { skin: '#94a3b8', accessory: 'golem_shoulders', heightScale: 1.16, rblxExpr: 'cyber', defaultAnimation: 'walk' }),

  // Superheroes & Villains (10)
  rblx('blox_crimson_hero', 'Blox Crimson Cape', 'Heroes', '#dc2626', '#ef4444', '#1d4ed8', '#facc15', { skin: SKIN_LIGHT, accessory: 'cape', rblxExpr: 'cool', defaultAnimation: 'jump' }),
  rblx('blox_bolt_flash', 'Blox Lightning Dash', 'Heroes', '#ef4444', '#dc2626', '#b91c1c', '#facc15', { skin: SKIN_LIGHT, accessory: 'antenna', rblxExpr: 'cool', defaultAnimation: 'run' }),
  rblx('blox_aqua_hero', 'Blox Ocean Guardian', 'Heroes', '#0284c7', '#14b8a6', '#0f766e', '#facc15', { skin: SKIN_TAN, accessory: 'cape', rblxExpr: 'cool', defaultAnimation: 'wave' }),
  rblx('blox_titan_steel', 'Blox Iron Titan', 'Heroes', '#dc2626', '#eab308', '#b91c1c', '#38bdf8', { skin: '#eab308', accessory: 'jetpack', rblxExpr: 'visor', defaultAnimation: 'jump' }),
  rblx('blox_shadow_bat', 'Blox Night Vigilante', 'Heroes', '#18181b', '#27272a', '#09090b', '#facc15', { skin: SKIN_LIGHT, accessory: 'cape', rblxExpr: 'angry', defaultAnimation: 'run' }),
  rblx('blox_solar_flare', 'Blox Solar Flare', 'Heroes', '#f97316', '#facc15', '#ea580c', '#fef08a', { skin: SKIN_LIGHT, accessory: 'wings', rblxExpr: 'happy', defaultAnimation: 'jump' }),
  rblx('blox_emerald_shield', 'Blox Emerald Hero', 'Heroes', '#16a34a', '#22c55e', '#14532d', '#4ade80', { skin: SKIN_DEEP, accessory: 'cape', rblxExpr: 'cool', defaultAnimation: 'idle' }),
  rblx('blox_frost_queen', 'Blox Frost Queen', 'Heroes', '#38bdf8', '#bae6fd', '#0284c7', '#e0f2fe', { skin: SKIN_PALE, accessory: 'crown_cape', slimLimbs: true, rblxExpr: 'wink', defaultAnimation: 'wave' }),
  rblx('blox_doom_lord', 'Blox Doom Overlord', 'Heroes', '#14532d', '#334155', '#0f172a', '#22c55e', { skin: '#475569', accessory: 'hood', rblxExpr: 'angry', defaultAnimation: 'idle' }),
  rblx('blox_chaos_jester', 'Blox Chaos Jester', 'Heroes', '#7c3aed', '#f43f5e', '#1e1b4b', '#facc15', { skin: '#f8fafc', accessory: 'horns', rblxExpr: 'happy', defaultAnimation: 'dance' }),

  // Monsters, Spooky & Halloween (12)
  rblx('blox_vampire', 'Blox Count Vampire', 'Monsters', '#18181b', '#27272a', '#09090b', '#dc2626', { skin: '#e2e8f0', accessory: 'cape', rblxExpr: 'vampire', defaultAnimation: 'walk' }),
  rblx('blox_werewolf', 'Blox Timber Wolfman', 'Monsters', '#78350f', '#92400e', '#451a03', '#ef4444', { skin: '#a16207', accessory: 'cat_ears', rblxExpr: 'angry', defaultAnimation: 'run' }),
  rblx('blox_skeleton', 'Blox Bone Skeleton', 'Monsters', '#1e293b', '#f1f5f9', '#334155', '#f8fafc', { skin: '#f8fafc', accessory: 'sword_back', rblxExpr: 'skeleton', defaultAnimation: 'walk' }),
  rblx('blox_pumpkin_head', 'Blox Pumpkin Jack', 'Monsters', '#1e293b', '#16a34a', '#0f172a', '#f97316', { skin: '#f97316', accessory: 'witch_hat', rblxExpr: 'angry', defaultAnimation: 'dance' }),
  rblx('blox_ghost', 'Blox Phantom Spirit', 'Monsters', '#e2e8f0', '#f8fafc', '#cbd5e1', '#38bdf8', { skin: '#f8fafc', accessory: 'halo', rblxExpr: 'skeleton', defaultAnimation: 'idle' }),
  rblx('blox_reaper', 'Blox Grim Hood', 'Monsters', '#09090b', '#09090b', '#09090b', '#ef4444', { skin: '#18181b', accessory: 'hood', rblxExpr: 'skeleton', defaultAnimation: 'walk' }),
  rblx('blox_mummy', 'Blox Tomb Mummy', 'Monsters', '#e7e5e4', '#d6d3d1', '#f5f5f4', '#eab308', { skin: '#d6d3d1', accessory: 'beanie', rblxExpr: 'mask', defaultAnimation: 'walk' }),
  rblx('blox_frankenstein', 'Blox Lab Monster', 'Monsters', '#4d7c0f', '#1e293b', '#0f172a', '#84cc16', { skin: '#65a30d', accessory: 'golem_shoulders', heightScale: 1.12, rblxExpr: 'angry', defaultAnimation: 'walk' }),
  rblx('blox_demon', 'Blox Inferno Imp', 'Monsters', '#991b1b', '#dc2626', '#450a0a', '#f97316', { skin: '#dc2626', accessory: 'horns', rblxExpr: 'angry', defaultAnimation: 'jump' }),
  rblx('blox_angel', 'Blox Seraph Angel', 'Monsters', '#f8fafc', '#f1f5f9', '#e2e8f0', '#fde047', { skin: SKIN_FAIR, accessory: 'wings', rblxExpr: 'happy', defaultAnimation: 'wave' }),
  rblx('blox_slime_boy', 'Blox Slime Kid', 'Monsters', '#22c55e', '#4ade80', '#16a34a', '#86efac', { skin: '#4ade80', accessory: 'beanie', rblxExpr: 'happy', defaultAnimation: 'jump' }),
  rblx('blox_lava_fiend', 'Blox Magma Brute', 'Monsters', '#7c2d12', '#ea580c', '#450a0a', '#facc15', { skin: '#ea580c', accessory: 'horns', rblxExpr: 'angry', defaultAnimation: 'walk' }),

  // Critter Hoodies & Royalty/Holidays (12)
  rblx('blox_cat_hoodie', 'Blox Kitty Hoodie', 'Hoodies', '#f472b6', '#f9a8d4', '#334155', '#fbcfe8', { skin: SKIN_FAIR, accessory: 'cat_ears', slimLimbs: true, rblxExpr: 'cat', defaultAnimation: 'dance' }),
  rblx('blox_fox_hoodie', 'Blox Red Fox Hoodie', 'Hoodies', '#ea580c', '#f97316', '#1e293b', '#f8fafc', { skin: SKIN_LIGHT, accessory: 'cat_ears', rblxExpr: 'wink', defaultAnimation: 'jump' }),
  rblx('blox_bunny_hoodie', 'Blox Bunny Hoodie', 'Hoodies', '#f8fafc', '#fbcfe8', '#64748b', '#f472b6', { skin: SKIN_FAIR, accessory: 'bunny_ears', slimLimbs: true, rblxExpr: 'happy', defaultAnimation: 'jump' }),
  rblx('blox_panda_hoodie', 'Blox Panda Hoodie', 'Hoodies', '#f8fafc', '#18181b', '#18181b', '#09090b', { skin: SKIN_LIGHT, accessory: 'cat_ears', rblxExpr: 'happy', defaultAnimation: 'wave' }),
  rblx('blox_frog_hoodie', 'Blox Frog Hoodie', 'Hoodies', '#22c55e', '#4ade80', '#15803d', '#bef264', { skin: SKIN_LIGHT, accessory: 'beanie', rblxExpr: 'happy', defaultAnimation: 'jump' }),
  rblx('blox_shark_hoodie', 'Blox Shark Hoodie', 'Hoodies', '#0284c7', '#38bdf8', '#1e293b', '#f8fafc', { skin: SKIN_LIGHT, accessory: 'hood', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_dino_hoodie', 'Blox Dino Onesie', 'Hoodies', '#16a34a', '#22c55e', '#14532d', '#facc15', { skin: SKIN_LIGHT, accessory: 'horns', rblxExpr: 'happy', defaultAnimation: 'dance' }),
  rblx('blox_bee_hoodie', 'Blox Bumblebee Hoodie', 'Hoodies', '#facc15', '#18181b', '#18181b', '#fde047', { skin: SKIN_FAIR, accessory: 'antenna', slimLimbs: true, rblxExpr: 'happy', defaultAnimation: 'dance' }),
  rblx('blox_king', 'Blox Royal King', 'Royalty', '#991b1b', '#eab308', '#1e293b', '#facc15', { skin: SKIN_LIGHT, accessory: 'crown_cape', rblxExpr: 'beard', defaultAnimation: 'wave' }),
  rblx('blox_queen', 'Blox Royal Queen', 'Royalty', '#6b21a8', '#a855f7', '#4c1d95', '#facc15', { skin: SKIN_FAIR, accessory: 'crown_cape', slimLimbs: true, rblxExpr: 'happy', defaultAnimation: 'wave' }),
  rblx('blox_prince', 'Blox Crown Prince', 'Royalty', '#1d4ed8', '#3b82f6', '#0f172a', '#facc15', { skin: SKIN_LIGHT, accessory: 'crown', rblxExpr: 'cool', defaultAnimation: 'walk' }),
  rblx('blox_santa', 'Blox Santa Claus', 'Royalty', '#dc2626', '#dc2626', '#991b1b', '#f8fafc', { skin: SKIN_LIGHT, accessory: 'santa_hat', rblxExpr: 'beard', defaultAnimation: 'wave' }),

  // ======================== MINECRAFT-STYLE CHARACTERS (108) ========================
  // Overworld & Armor Tiers (14)
  vox('voxel_wood_crafter', 'Voxel Oak Crafter', 'Armor Tiers', '#92400e', '#78350f', '#451a03', '#b45309', { accessory: 'pickaxe_back', eyeColor: '#16a34a', hair: '#451a03' }),
  vox('voxel_stone_guard', 'Voxel Cobble Guard', 'Armor Tiers', '#64748b', '#475569', '#334155', '#94a3b8', { accessory: 'sword_back', eyeColor: '#0f172a', hair: '#1e293b' }),
  vox('voxel_iron_knight', 'Voxel Iron Knight', 'Armor Tiers', '#cbd5e1', '#e2e8f0', '#94a3b8', '#f8fafc', { accessory: 'knight_crest', eyeColor: '#1d4ed8', hair: '#475569' }),
  vox('voxel_gold_paladin', 'Voxel Gold Paladin', 'Armor Tiers', '#eab308', '#facc15', '#ca8a04', '#fef08a', { accessory: 'crown', eyeColor: '#0284c7', hair: '#b45309' }),
  vox('voxel_diamond_hero', 'Voxel Diamond Hero', 'Armor Tiers', '#22d3ee', '#06b6d4', '#0891b2', '#67e8f9', { accessory: 'sword_back', eyeColor: '#0e7490', hair: '#1e293b', beard: '#451a03' }),
  vox('voxel_netherite_lord', 'Voxel Netherite Lord', 'Armor Tiers', '#27272a', '#3f3f46', '#18181b', '#a855f7', { accessory: 'cape', eyeColor: '#ef4444', hair: '#09090b', defaultAnimation: 'idle' }),
  vox('voxel_emerald_champ', 'Voxel Emerald Knight', 'Armor Tiers', '#10b981', '#059669', '#065f46', '#6ee7b7', { accessory: 'crown', eyeColor: '#047857', hair: '#3f6212' }),
  vox('voxel_redstone_eng', 'Voxel Redstone Tech', 'Armor Tiers', '#dc2626', '#991b1b', '#334155', '#f87171', { accessory: 'headphones', eyeColor: '#dc2626', hair: '#451a03', hairStyle: 'visor' }),
  vox('voxel_lapis_mage', 'Voxel Lapis Enchanter', 'Armor Tiers', '#1d4ed8', '#1e40af', '#1e3a8a', '#60a5fa', { accessory: 'wizard_hat', eyeColor: '#38bdf8', hair: '#e2e8f0', beard: '#cbd5e1' }),
  vox('voxel_amethyst_sage', 'Voxel Amethyst Sage', 'Armor Tiers', '#7e22ce', '#9333ea', '#581c87', '#e879f9', { accessory: 'cape', eyeColor: '#d946ef', hair: '#6b21a8', slimLimbs: true }),
  vox('voxel_copper_smith', 'Voxel Copper Smith', 'Armor Tiers', '#c2410c', '#ea580c', '#451a03', '#34d399', { accessory: 'pickaxe_back', eyeColor: '#0d9488', hair: '#7c2d12', beard: '#7c2d12' }),
  vox('voxel_obsidian_tank', 'Voxel Obsidian Tank', 'Armor Tiers', '#1e1b4b', '#312e81', '#0f0720', '#a855f7', { accessory: 'golem_shoulders', eyeColor: '#c084fc', hair: '#09090b', heightScale: 1.1 }),
  vox('voxel_elytra_flyer', 'Voxel Elytra Flyer', 'Armor Tiers', '#0284c7', '#38bdf8', '#1e293b', '#94a3b8', { accessory: 'elytra', eyeColor: '#0284c7', hair: '#78350f', defaultAnimation: 'jump' }),
  vox('voxel_elytra_ace', 'Voxel Winged Explorer', 'Armor Tiers', '#e11d48', '#f43f5e', '#1e293b', '#cbd5e1', { accessory: 'elytra', slimLimbs: true, eyeColor: '#16a34a', hair: '#ea580c', hairStyle: 'bangs', defaultAnimation: 'jump' }),

  // Villagers, Traders & Illagers (12)
  vox('voxel_villager', 'Voxel Plains Villager', 'Villagers', '#78350f', '#92400e', '#451a03', '#b97a52', { skin: '#d49a6a', hairStyle: 'villager', eyeColor: '#16a34a', accessory: 'none' }),
  vox('voxel_farmer_villager', 'Voxel Crop Farmer', 'Villagers', '#854d0e', '#a16207', '#451a03', '#eab308', { skin: '#d49a6a', hairStyle: 'villager', eyeColor: '#15803d', accessory: 'villager_hat' }),
  vox('voxel_librarian', 'Voxel Librarian', 'Villagers', '#f8fafc', '#dc2626', '#78350f', '#facc15', { skin: '#d49a6a', hairStyle: 'villager', eyeColor: '#0284c7', accessory: 'sunglasses', defaultAnimation: 'talk' }),
  vox('voxel_blacksmith', 'Voxel Weaponsmith', 'Villagers', '#334155', '#78350f', '#1e293b', '#475569', { skin: '#c68b59', hairStyle: 'villager', eyeColor: '#1e293b', accessory: 'golem_shoulders' }),
  vox('voxel_cleric', 'Voxel Brewing Cleric', 'Villagers', '#6b21a8', '#7e22ce', '#4c1d95', '#e879f9', { skin: '#d49a6a', hairStyle: 'villager', eyeColor: '#a855f7', accessory: 'cape' }),
  vox('voxel_wandering_trader', 'Voxel Nomad Trader', 'Villagers', '#1d4ed8', '#0284c7', '#78350f', '#facc15', { skin: '#d49a6a', hairStyle: 'villager', eyeColor: '#0ea5e9', accessory: 'hood' }),
  vox('voxel_pillager', 'Voxel Crossbow Raider', 'Villagers', '#475569', '#334155', '#1e293b', '#94a3b8', { skin: '#94a3b8', hairStyle: 'villager', eyeColor: '#0f172a', accessory: 'hood' }),
  vox('voxel_vindicator', 'Voxel Axe Vindicator', 'Villagers', '#1e293b', '#334155', '#0f172a', '#cbd5e1', { skin: '#94a3b8', hairStyle: 'villager', eyeColor: '#0284c7', accessory: 'sword_back' }),
  vox('voxel_evoker', 'Voxel Spell Evoker', 'Villagers', '#18181b', '#eab308', '#09090b', '#facc15', { skin: '#94a3b8', hairStyle: 'villager', eyeColor: '#16a34a', accessory: 'cape' }),
  vox('voxel_ravager_guard', 'Voxel Raid Captain', 'Villagers', '#3f3f46', '#52525b', '#27272a', '#ef4444', { skin: '#94a3b8', hairStyle: 'villager', eyeColor: '#ef4444', accessory: 'horns', heightScale: 1.08 }),
  vox('voxel_witch', 'Voxel Swamp Witch', 'Villagers', '#581c87', '#6b21a8', '#15803d', '#a3e635', { skin: '#a3b18a', hairStyle: 'villager', eyeColor: '#7c3aed', accessory: 'witch_hat' }),
  vox('voxel_illusioner', 'Voxel Blue Illusioner', 'Villagers', '#1d4ed8', '#1e40af', '#0f172a', '#38bdf8', { skin: '#94a3b8', hairStyle: 'villager', eyeColor: '#38bdf8', accessory: 'hood' }),

  // Undead & Overworld Mobs (14)
  vox('voxel_skeleton', 'Voxel Bone Archer', 'Overworld Mobs', '#cbd5e1', '#e2e8f0', '#94a3b8', '#f8fafc', { skin: '#e2e8f0', hairStyle: 'skull', eyeColor: '#0f172a', slimLimbs: true, accessory: 'sword_back' }),
  vox('voxel_stray', 'Voxel Frost Stray', 'Overworld Mobs', '#64748b', '#94a3b8', '#475569', '#7dd3fc', { skin: '#cbd5e1', hairStyle: 'skull', eyeColor: '#38bdf8', slimLimbs: true, accessory: 'hood' }),
  vox('voxel_wither_skeleton', 'Voxel Wither Skeleton', 'Overworld Mobs', '#18181b', '#27272a', '#09090b', '#ef4444', { skin: '#27272a', hairStyle: 'skull', eyeColor: '#94a3b8', heightScale: 1.18, accessory: 'sword_back' }),
  vox('voxel_husk', 'Voxel Desert Husk', 'Overworld Mobs', '#a16207', '#ca8a04', '#713f12', '#fde68a', { skin: '#b49464', hairStyle: 'bald', eyeColor: '#18181b', sclera: '#854d0e', mouth: '#78350f' }),
  vox('voxel_drowned', 'Voxel Ocean Drowned', 'Overworld Mobs', '#0f766e', '#14b8a6', '#134e4a', '#22d3ee', { skin: '#2dd4bf', hairStyle: 'short', hair: '#115e59', eyeColor: '#67e8f9', sclera: '#0f172a', mouth: '#134e4a' }),
  vox('voxel_zombie_villager', 'Voxel Zombie Villager', 'Overworld Mobs', '#78350f', '#4d7c0f', '#3f6212', '#65a30d', { skin: '#4d7c0f', hairStyle: 'villager', eyeColor: '#dc2626' }),
  vox('voxel_iron_golem', 'Voxel Iron Golem', 'Overworld Mobs', '#e2e8f0', '#cbd5e1', '#94a3b8', '#22c55e', { skin: '#e2e8f0', hairStyle: 'villager', eyeColor: '#dc2626', accessory: 'golem_shoulders', heightScale: 1.28 }),
  vox('voxel_snow_golem', 'Voxel Snow Golem', 'Overworld Mobs', '#f8fafc', '#f1f5f9', '#e2e8f0', '#f97316', { skin: '#f97316', hairStyle: 'bald', eyeColor: '#09090b', mouth: '#09090b', accessory: 'tophat' }),
  vox('voxel_warden', 'Voxel Deep Warden', 'Overworld Mobs', '#0f172a', '#164e63', '#083344', '#22d3ee', { skin: '#0f172a', hairStyle: 'warden', eyeColor: '#22d3ee', accessory: 'antlers', heightScale: 1.28 }),
  vox('voxel_breeze', 'Voxel Gale Breeze', 'Overworld Mobs', '#6366f1', '#818cf8', '#312e81', '#a5b4fc', { skin: '#818cf8', hairStyle: 'short', hair: '#4f46e5', eyeColor: '#0f172a', accessory: 'cape', defaultAnimation: 'jump' }),
  vox('voxel_creaking', 'Voxel Bark Creaking', 'Overworld Mobs', '#451a03', '#78350f', '#292524', '#f97316', { skin: '#451a03', hairStyle: 'warden', eyeColor: '#f97316', slimLimbs: true, heightScale: 1.15 }),
  vox('voxel_charged_creeper', 'Voxel Charged Creeper', 'Overworld Mobs', '#38bdf8', '#22c55e', '#16a34a', '#7dd3fc', { variant: 'creeper_quad', creeperPalette: ['#38bdf8', '#4ade80', '#22d3ee', '#16a34a'], defaultAnimation: 'run' }),
  vox('voxel_magma_creeper', 'Voxel Magma Creeper', 'Overworld Mobs', '#ea580c', '#dc2626', '#991b1b', '#facc15', { variant: 'creeper_quad', creeperPalette: ['#f97316', '#dc2626', '#facc15', '#7c2d12'], defaultAnimation: 'walk' }),
  vox('voxel_frost_creeper', 'Voxel Frost Creeper', 'Overworld Mobs', '#7dd3fc', '#38bdf8', '#0284c7', '#e0f2fe', { variant: 'creeper_quad', creeperPalette: ['#bae6fd', '#38bdf8', '#0284c7', '#e0f2fe'], defaultAnimation: 'walk' }),

  // Nether & End Entities (12)
  vox('voxel_piglin', 'Voxel Gold Piglin', 'Nether & End', '#78350f', '#f9a8d4', '#451a03', '#eab308', { skin: '#f9a8d4', hairStyle: 'animal', eyeColor: '#f8fafc', sclera: '#09090b', mouth: '#be185d', accessory: 'sword_back' }),
  vox('voxel_piglin_brute', 'Voxel Piglin Brute', 'Nether & End', '#18181b', '#eab308', '#27272a', '#facc15', { skin: '#f472b6', hairStyle: 'animal', eyeColor: '#f8fafc', sclera: '#09090b', accessory: 'golem_shoulders', heightScale: 1.08 }),
  vox('voxel_zombified_piglin', 'Voxel Zombie Piglin', 'Nether & End', '#78350f', '#4d7c0f', '#451a03', '#f472b6', { skin: '#f9a8d4', hairStyle: 'animal', eyeColor: '#09090b', mouth: '#4d7c0f', accessory: 'sword_back' }),
  vox('voxel_blaze_kin', 'Voxel Blaze Sentinel', 'Nether & End', '#f59e0b', '#ea580c', '#b45309', '#fde047', { skin: '#f59e0b', hairStyle: 'short', hair: '#dc2626', eyeColor: '#fef08a', sclera: '#991b1b', accessory: 'halo', defaultAnimation: 'jump' }),
  vox('voxel_magma_cube_knight', 'Voxel Magma Knight', 'Nether & End', '#450a0a', '#7c2d12', '#1c1917', '#f97316', { skin: '#292524', hairStyle: 'visor', eyeColor: '#f97316', accessory: 'horns' }),
  vox('voxel_wither_knight', 'Voxel Wither Champion', 'Nether & End', '#18181b', '#09090b', '#18181b', '#38bdf8', { skin: '#09090b', hairStyle: 'skull', eyeColor: '#38bdf8', accessory: 'crown_cape', heightScale: 1.12 }),
  vox('voxel_ghast_spirit', 'Voxel Pale Ghastling', 'Nether & End', '#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8', { skin: '#f8fafc', hairStyle: 'bald', eyeColor: '#1e293b', mouth: '#475569', accessory: 'wings' }),
  vox('voxel_crimson_warrior', 'Voxel Crimson Strider', 'Nether & End', '#991b1b', '#b91c1c', '#450a0a', '#f43f5e', { skin: '#fca5a5', hairStyle: 'bandana', hair: '#7f1d1d', eyeColor: '#f59e0b', accessory: 'sword_back' }),
  vox('voxel_warped_ranger', 'Voxel Warped Ranger', 'Nether & End', '#0f766e', '#14b8a6', '#134e4a', '#2dd4bf', { skin: '#5eead4', hairStyle: 'bangs', hair: '#115e59', eyeColor: '#d946ef', slimLimbs: true, accessory: 'cape' }),
  vox('voxel_shulker_guard', 'Voxel Shulker Guard', 'Nether & End', '#9333ea', '#7e22ce', '#581c87', '#fef08a', { skin: '#fef08a', hairStyle: 'bald', eyeColor: '#09090b', accessory: 'golem_shoulders' }),
  vox('voxel_ender_knight', 'Voxel End Knight', 'Nether & End', '#09090b', '#18181b', '#09090b', '#d946ef', { skin: '#09090b', hairStyle: 'visor', eyeColor: '#e879f9', accessory: 'sword_back', heightScale: 1.12 }),
  vox('voxel_dragon_scion', 'Voxel End Dragonkin', 'Nether & End', '#18181b', '#27272a', '#09090b', '#c026d3', { skin: '#18181b', hairStyle: 'warden', eyeColor: '#e879f9', accessory: 'wings', defaultAnimation: 'jump' }),

  // Biome Explorers (12)
  vox('voxel_forest_scout', 'Voxel Forest Scout', 'Biomes', '#15803d', '#16a34a', '#78350f', '#84cc16', { skin: SKIN_LIGHT, hair: '#451a03', eyeColor: '#16a34a', accessory: 'backpack' }),
  vox('voxel_desert_nomad', 'Voxel Desert Nomad', 'Biomes', '#fde68a', '#f59e0b', '#b45309', '#0284c7', { skin: SKIN_TAN, hairStyle: 'bandana', hair: '#f8fafc', eyeColor: '#451a03', accessory: 'hood' }),
  vox('voxel_taiga_hunter', 'Voxel Taiga Trapper', 'Biomes', '#78350f', '#92400e', '#1e293b', '#f8fafc', { skin: SKIN_LIGHT, hair: '#3e2723', eyeColor: '#0284c7', beard: '#3e2723', accessory: 'beanie' }),
  vox('voxel_jungle_explorer', 'Voxel Jungle Trekker', 'Biomes', '#4d7c0f', '#65a30d', '#3f6212', '#facc15', { skin: SKIN_DEEP, hair: '#09090b', eyeColor: '#16a34a', accessory: 'backpack' }),
  vox('voxel_snow_climber', 'Voxel Tundra Climber', 'Biomes', '#e2e8f0', '#38bdf8', '#334155', '#0284c7', { skin: SKIN_PALE, hair: '#1e293b', eyeColor: '#0ea5e9', accessory: 'beanie' }),
  vox('voxel_swamp_alchemist', 'Voxel Mangrove Brewer', 'Biomes', '#3f6212', '#4d7c0f', '#365314', '#a3e635', { skin: SKIN_TAN, hairStyle: 'bangs', hair: '#1a2e05', eyeColor: '#84cc16', accessory: 'witch_hat' }),
  vox('voxel_mesa_bandit', 'Voxel Badlands Ranger', 'Biomes', '#c2410c', '#ea580c', '#78350f', '#facc15', { skin: SKIN_TAN, hairStyle: 'bandana', hair: '#dc2626', eyeColor: '#451a03', accessory: 'fedora' }),
  vox('voxel_cherry_monk', 'Voxel Cherry Blossom Monk', 'Biomes', '#f9a8d4', '#f472b6', '#be185d', '#fbcfe8', { skin: SKIN_FAIR, hairStyle: 'bangs', hair: '#451a03', eyeColor: '#db2777', slimLimbs: true, accessory: 'halo' }),
  vox('voxel_deep_miner', 'Voxel Deep Slate Miner', 'Biomes', '#334155', '#475569', '#1e293b', '#22d3ee', { skin: SKIN_TAN, hair: '#09090b', eyeColor: '#06b6d4', accessory: 'hardhat' }),
  vox('voxel_ocean_diver', 'Voxel Prismarine Diver', 'Biomes', '#0d9488', '#14b8a6', '#0f766e', '#5eead4', { skin: SKIN_LIGHT, hairStyle: 'visor', hair: '#1e293b', eyeColor: '#22d3ee', accessory: 'helmet_visor' }),
  vox('voxel_savanna_chief', 'Voxel Acacia Warden', 'Biomes', '#ca8a04', '#ea580c', '#78350f', '#facc15', { skin: SKIN_DEEP, hair: '#18181b', eyeColor: '#d97706', accessory: 'cape' }),
  vox('voxel_mushroom_mage', 'Voxel Mooshroom Sage', 'Biomes', '#dc2626', '#f8fafc', '#991b1b', '#fca5a5', { skin: SKIN_LIGHT, hair: '#f8fafc', eyeColor: '#dc2626', accessory: 'wizard_hat' }),

  // RPG Classes (12)
  vox('voxel_paladin', 'Voxel Sun Paladin', 'RPG Classes', '#f8fafc', '#eab308', '#64748b', '#facc15', { skin: SKIN_LIGHT, hair: '#eab308', eyeColor: '#0284c7', accessory: 'crown_cape' }),
  vox('voxel_berserker', 'Voxel Axe Berserker', 'RPG Classes', '#991b1b', SKIN_TAN, '#451a03', '#ef4444', { skin: SKIN_TAN, hair: '#dc2626', beard: '#b91c1c', eyeColor: '#dc2626', accessory: 'horns' }),
  vox('voxel_assassin', 'Voxel Shadow Assassin', 'RPG Classes', '#18181b', '#27272a', '#09090b', '#ef4444', { skin: SKIN_LIGHT, hairStyle: 'bandana', hair: '#09090b', eyeColor: '#ef4444', slimLimbs: true, accessory: 'hood' }),
  vox('voxel_ranger_elf', 'Voxel Sylvan Elf', 'RPG Classes', '#15803d', '#22c55e', '#3f6212', '#fde047', { skin: SKIN_FAIR, hairStyle: 'bangs', hair: '#fef08a', eyeColor: '#22c55e', slimLimbs: true, accessory: 'cape' }),
  vox('voxel_pyromancer', 'Voxel Fire Pyromancer', 'RPG Classes', '#dc2626', '#f97316', '#7c2d12', '#facc15', { skin: SKIN_TAN, hair: '#ea580c', eyeColor: '#f97316', accessory: 'wizard_hat' }),
  vox('voxel_cryomancer', 'Voxel Ice Cryomancer', 'RPG Classes', '#0284c7', '#38bdf8', '#1e3a8a', '#bae6fd', { skin: SKIN_PALE, hairStyle: 'bangs', hair: '#bae6fd', eyeColor: '#38bdf8', slimLimbs: true, accessory: 'wizard_hat' }),
  vox('voxel_necromancer', 'Voxel Bone Necromancer', 'RPG Classes', '#1e1b4b', '#312e81', '#09090b', '#4ade80', { skin: '#cbd5e1', hairStyle: 'skull', eyeColor: '#4ade80', accessory: 'hood' }),
  vox('voxel_cleric_healer', 'Voxel Dawn Healer', 'RPG Classes', '#f8fafc', '#fde68a', '#e2e8f0', '#facc15', { skin: SKIN_FAIR, hairStyle: 'bangs', hair: '#facc15', eyeColor: '#0ea5e9', slimLimbs: true, accessory: 'halo' }),
  vox('voxel_bard', 'Voxel Lute Bard', 'RPG Classes', '#be185d', '#f43f5e', '#4c0519', '#facc15', { skin: SKIN_LIGHT, hair: '#78350f', eyeColor: '#16a34a', accessory: 'fedora', defaultAnimation: 'dance' }),
  vox('voxel_samurai', 'Voxel Pixel Samurai', 'RPG Classes', '#b91c1c', '#18181b', '#0f172a', '#eab308', { skin: SKIN_LIGHT, hair: '#09090b', eyeColor: '#1e293b', accessory: 'samurai_helm' }),
  vox('voxel_pirate', 'Voxel Pixel Pirate', 'RPG Classes', '#991b1b', '#f8fafc', '#1e293b', '#facc15', { skin: SKIN_TAN, hairStyle: 'bandana', hair: '#dc2626', beard: '#18181b', eyeColor: '#451a03', accessory: 'pirate_hat' }),
  vox('voxel_gladiator', 'Voxel Arena Gladiator', 'RPG Classes', '#92400e', SKIN_TAN, '#78350f', '#eab308', { skin: SKIN_TAN, hair: '#18181b', eyeColor: '#451a03', accessory: 'knight_crest' }),

  // Pixel Critter Hybrids (12)
  vox('voxel_wolf_tamer', 'Voxel Wolf Hybrid', 'Critters', '#94a3b8', '#cbd5e1', '#64748b', '#38bdf8', { skin: '#cbd5e1', hairStyle: 'animal', eyeColor: '#0284c7', mouth: '#475569', accessory: 'cat_ears' }),
  vox('voxel_fox_boy', 'Voxel Red Fox Hybrid', 'Critters', '#ea580c', '#f97316', '#1e293b', '#f8fafc', { skin: '#f97316', hairStyle: 'animal', eyeColor: '#16a34a', mouth: '#f8fafc', accessory: 'cat_ears' }),
  vox('voxel_axolotl_kid', 'Voxel Axolotl Kid', 'Critters', '#f472b6', '#fbcfe8', '#db2777', '#f9a8d4', { skin: '#fbcfe8', hairStyle: 'animal', eyeColor: '#09090b', mouth: '#f43f5e', accessory: 'cat_ears', defaultAnimation: 'jump' }),
  vox('voxel_bee_keeper', 'Voxel Honey Bee Kid', 'Critters', '#facc15', '#18181b', '#18181b', '#38bdf8', { skin: '#fde047', hairStyle: 'short', hair: '#18181b', eyeColor: '#38bdf8', accessory: 'antenna', defaultAnimation: 'dance' }),
  vox('voxel_frog_sage', 'Voxel Swamp Frog', 'Critters', '#22c55e', '#4ade80', '#15803d', '#fde047', { skin: '#4ade80', hairStyle: 'animal', eyeColor: '#facc15', mouth: '#86efac', accessory: 'crown', defaultAnimation: 'jump' }),
  vox('voxel_panda_monk', 'Voxel Bamboo Panda', 'Critters', '#f8fafc', '#18181b', '#18181b', '#22c55e', { skin: '#f8fafc', hairStyle: 'animal', eyeColor: '#09090b', mouth: '#334155', accessory: 'cat_ears' }),
  vox('voxel_cat_girl', 'Voxel Calico Cat', 'Critters', '#f59e0b', '#f8fafc', '#78350f', '#fb923c', { skin: '#fde68a', hairStyle: 'animal', eyeColor: '#22c55e', mouth: '#f472b6', slimLimbs: true, accessory: 'cat_ears' }),
  vox('voxel_bunny_mage', 'Voxel Rabbit Mage', 'Critters', '#f8fafc', '#e2e8f0', '#cbd5e1', '#f472b6', { skin: '#f8fafc', hairStyle: 'animal', eyeColor: '#e11d48', mouth: '#fda4af', slimLimbs: true, accessory: 'bunny_ears', defaultAnimation: 'jump' }),
  vox('voxel_mooshroom_folk', 'Voxel Mooshroom Kid', 'Critters', '#dc2626', '#f8fafc', '#991b1b', '#fca5a5', { skin: '#f8fafc', hairStyle: 'animal', eyeColor: '#09090b', mouth: '#dc2626', accessory: 'cat_ears' }),
  vox('voxel_allay_spirit', 'Voxel Blue Allay', 'Critters', '#38bdf8', '#7dd3fc', '#0284c7', '#e0f2fe', { skin: '#38bdf8', hairStyle: 'short', hair: '#0284c7', eyeColor: '#0c4a6e', accessory: 'wings', defaultAnimation: 'jump' }),
  vox('voxel_turtle_knight', 'Voxel Shell Knight', 'Critters', '#15803d', '#22c55e', '#4d7c0f', '#fde047', { skin: '#65a30d', hairStyle: 'short', hair: '#15803d', eyeColor: '#09090b', accessory: 'backpack' }),
  vox('voxel_slime_hero', 'Voxel Slime Knight', 'Critters', '#4ade80', '#86efac', '#22c55e', '#bef264', { skin: '#4ade80', hairStyle: 'bald', eyeColor: '#14532d', mouth: '#166534', accessory: 'sword_back', defaultAnimation: 'jump' }),

  // Sci-Fi, Modern & Elemental Voxels (10)
  vox('voxel_astronaut', 'Voxel Moon Astronaut', 'Sci-Fi & Elem', '#f8fafc', '#e2e8f0', '#cbd5e1', '#f97316', { skin: '#f8fafc', hairStyle: 'visor', eyeColor: '#38bdf8', accessory: 'jetpack' }),
  vox('voxel_cyborg', 'Voxel Cyborg Unit', 'Sci-Fi & Elem', '#64748b', '#94a3b8', '#334155', '#22d3ee', { skin: '#94a3b8', hairStyle: 'visor', eyeColor: '#22d3ee', accessory: 'antenna' }),
  vox('voxel_neon_hacker', 'Voxel Cyber Glitch', 'Sci-Fi & Elem', '#09090b', '#18181b', '#09090b', '#e879f9', { skin: '#18181b', hairStyle: 'visor', eyeColor: '#e879f9', accessory: 'headphones', defaultAnimation: 'dance' }),
  vox('voxel_hazmat', 'Voxel Hazmat Tech', 'Sci-Fi & Elem', '#facc15', '#eab308', '#ca8a04', '#0f172a', { skin: '#eab308', hairStyle: 'visor', eyeColor: '#38bdf8', accessory: 'backpack' }),
  vox('voxel_mech_golem', 'Voxel Steel Mech', 'Sci-Fi & Elem', '#475569', '#64748b', '#334155', '#f97316', { skin: '#475569', hairStyle: 'visor', eyeColor: '#f97316', accessory: 'golem_shoulders', heightScale: 1.15 }),
  vox('voxel_fire_elemental', 'Voxel Flame Spirit', 'Sci-Fi & Elem', '#ea580c', '#dc2626', '#7c2d12', '#fde047', { skin: '#f97316', hairStyle: 'short', hair: '#facc15', eyeColor: '#fef08a', accessory: 'halo', defaultAnimation: 'jump' }),
  vox('voxel_water_elemental', 'Voxel Tide Spirit', 'Sci-Fi & Elem', '#0284c7', '#0ea5e9', '#0369a1', '#67e8f9', { skin: '#38bdf8', hairStyle: 'bangs', hair: '#0284c7', eyeColor: '#e0f2fe', accessory: 'cape' }),
  vox('voxel_earth_elemental', 'Voxel Stone Titan', 'Sci-Fi & Elem', '#57534e', '#44403c', '#292524', '#4ade80', { skin: '#78716c', hairStyle: 'short', hair: '#22c55e', eyeColor: '#4ade80', accessory: 'golem_shoulders', heightScale: 1.1 }),
  vox('voxel_wind_elemental', 'Voxel Sky Zephyr', 'Sci-Fi & Elem', '#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', { skin: '#f0f9ff', hairStyle: 'bangs', hair: '#7dd3fc', eyeColor: '#0284c7', slimLimbs: true, accessory: 'wings' }),
  vox('voxel_lightning_mage', 'Voxel Storm Caster', 'Sci-Fi & Elem', '#1e1b4b', '#eab308', '#312e81', '#fef08a', { skin: SKIN_LIGHT, hair: '#facc15', eyeColor: '#38bdf8', accessory: 'wizard_hat' }),

  // Royal, Holiday & Builders (10)
  vox('voxel_king', 'Voxel Overworld King', 'Royalty', '#b91c1c', '#eab308', '#1e293b', '#facc15', { skin: SKIN_LIGHT, hair: '#78350f', beard: '#78350f', eyeColor: '#1d4ed8', accessory: 'crown_cape', defaultAnimation: 'wave' }),
  vox('voxel_queen', 'Voxel Overworld Queen', 'Royalty', '#7c3aed', '#a855f7', '#4c1d95', '#facc15', { skin: SKIN_FAIR, hairStyle: 'bangs', hair: '#facc15', eyeColor: '#0284c7', slimLimbs: true, accessory: 'crown_cape', defaultAnimation: 'wave' }),
  vox('voxel_princess', 'Voxel Blossom Princess', 'Royalty', '#f472b6', '#f9a8d4', '#db2777', '#fde047', { skin: SKIN_FAIR, hairStyle: 'bangs', hair: '#78350f', eyeColor: '#16a34a', slimLimbs: true, accessory: 'crown', defaultAnimation: 'dance' }),
  vox('voxel_prince', 'Voxel Crown Prince', 'Royalty', '#0284c7', '#38bdf8', '#1e3a8a', '#facc15', { skin: SKIN_LIGHT, hair: '#451a03', eyeColor: '#1d4ed8', accessory: 'crown' }),
  vox('voxel_jester', 'Voxel Court Jester', 'Royalty', '#dc2626', '#7c3aed', '#facc15', '#f43f5e', { skin: '#f8fafc', hairStyle: 'bandana', hair: '#7c3aed', eyeColor: '#09090b', accessory: 'horns', defaultAnimation: 'dance' }),
  vox('voxel_santa', 'Voxel Winter Santa', 'Royalty', '#dc2626', '#b91c1c', '#18181b', '#f8fafc', { skin: SKIN_LIGHT, hair: '#f8fafc', beard: '#f8fafc', eyeColor: '#0284c7', accessory: 'santa_hat', defaultAnimation: 'wave' }),
  vox('voxel_elf', 'Voxel Toymaker Elf', 'Royalty', '#16a34a', '#dc2626', '#15803d', '#facc15', { skin: SKIN_FAIR, hair: '#eab308', eyeColor: '#16a34a', accessory: 'santa_hat', heightScale: 0.85, defaultAnimation: 'jump' }),
  vox('voxel_snowman_hero', 'Voxel Frosty Knight', 'Royalty', '#f8fafc', '#e2e8f0', '#cbd5e1', '#ef4444', { skin: '#f8fafc', hairStyle: 'bald', eyeColor: '#09090b', mouth: '#f97316', accessory: 'tophat' }),
  vox('voxel_architect', 'Voxel Master Builder', 'Royalty', '#f97316', '#0284c7', '#1e3a8a', '#eab308', { skin: SKIN_TAN, hair: '#3e2723', eyeColor: '#0284c7', accessory: 'hardhat' }),
  vox('voxel_chef', 'Voxel Cake Baker', 'Royalty', '#f8fafc', '#f1f5f9', '#334155', '#f43f5e', { skin: SKIN_LIGHT, hair: '#451a03', eyeColor: '#451a03', accessory: 'chef_hat', defaultAnimation: 'talk' }),
];

const BLOCKY_ANIMS: AnimationPreset[] = [
  'idle',
  'walk',
  'run',
  'jump',
  'wave',
  'talk',
  'dance',
  'sit',
];

const CREEPER_ANIMS: AnimationPreset[] = ['idle', 'walk', 'run', 'jump', 'turn'];

export const BLOCKY_CATALOG_ENTRIES: AssetDefinition[] = BLOCKY_ROSTER.map((spec) => ({
  id: spec.id,
  name: spec.name,
  category: 'characters',
  subcategory: spec.brand === 'roblox' ? 'Roblox' : 'Minecraft',
  description: `${spec.brand === 'roblox' ? 'Roblox-style' : 'Minecraft-style'} ${spec.theme} character with custom face art, rigged limbs, and ${spec.accessory === 'none' ? 'classic blocky silhouette' : spec.accessory.replace(/_/g, ' ')} gear.`,
  defaultColor: spec.torso,
  accentColor: spec.accent,
  animations: spec.variant === 'creeper_quad' ? CREEPER_ANIMS : BLOCKY_ANIMS,
  defaultAnimation: spec.defaultAnimation ?? 'idle',
  defaultScale: 1,
  partsCount: spec.variant === 'creeper_quad' ? 6 : spec.accessory === 'none' ? 12 : 15,
}));
