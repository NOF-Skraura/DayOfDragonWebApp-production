// User types
export interface User {
  id: string;
  email: string;
  displayName?: string;
  steamId?: string;
  avatar?: string;
  clanId?: string;
  currentServerId?: string;
  privacy: {
    showDragons: boolean;
    showNests: boolean;
    showClan: boolean;
    showProfile: boolean;
  };
  createdAt: number;
  lastLogin: number;
}

// Dragon types
export type DragonSpecies = 
  | 'Inferno Ravager'
  | 'Flamme Stalker'
  | 'Biolumin'
  | 'Broodwatcher'
  | 'Blitz Striker'
  | 'Shadow Scale'
  | 'Acid Spitter Drake'
  | 'Singe Crest Wyvern'
  | 'Feathered Zygovo';

export type DragonGender = 'male' | 'female';
export type DragonPurity = 'none' | 'pure' | 'ultra_pure';
export type DragonStats = '18A+' | '18A' | 'A++' | 'else';

export interface Dragon {
  id: string;
  ownerId: string;
  serverId: string;
  name: string;
  species: DragonSpecies;
  gender: DragonGender;
  skin: string;
  isDominant?: boolean;
  purity?: DragonPurity;
  stats?: DragonStats;
  isAdult: boolean;
  isFavorite?: boolean;
  notes?: string;
  ownerName?: string;
  createdAt: number;
  updatedAt: number;
}

// Nest types
export type NestStatus = 'active' | 'hatched' | 'abandoned';
export type EggStatus = 'incubating' | 'research' | 'ready';
export type StatGrade = 'F-' | 'F' | 'F+' | 'D-' | 'D' | 'D+' | 'C-' | 'C' | 'C+' | 'B-' | 'B' | 'B+' | 'A-' | 'A' | 'A+' | 'A++';

export interface EggStats {
  lifeExpectancy: StatGrade;
  scaleThickness: StatGrade;
  endurance: StatGrade;
  bileProduction: StatGrade;
  biteForce: StatGrade;
  power: StatGrade;
  strength: StatGrade;
  nutrientAbsorption: StatGrade;
  waterRetention: StatGrade;
  toxinTolerance: StatGrade;
  impactResistance: StatGrade;
  pierceResistance: StatGrade;
  fireResistance: StatGrade;
  frostResistance: StatGrade;
  plasmaResistance: StatGrade;
  lightningResistance: StatGrade;
  acidResistance: StatGrade;
  venomResistance: StatGrade;
}

export interface Egg {
  id: string;
  stats: EggStats;
  status: EggStatus;
  eta?: number;
}

export interface Nest {
  id: string;
  ownerId: string;
  serverId: string;
  species: DragonSpecies;
  fatherId: string;
  motherId: string;
  eggCount: number;
  eggs?: Egg[];
  status: NestStatus;
  hatchTime?: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

// Crystal types
export type CrystalColor = 'red' | 'blue' | 'green' | 'purple' | 'yellow' | 'white' | 'black';
export type CrystalStatus = 'active' | 'collected' | 'expired';

export interface Crystal {
  id: string;
  serverId: string;
  color: CrystalColor;
  location: string;
  reportedBy: string;
  reportedAt: number;
  status: CrystalStatus;
}

// Custom Notification types
export type NotificationType = 'crystal' | 'nest';
export type DragonStatsFilter = '18A+' | '1++' | '2++' | '3++' | '4++' | '5++' | '6++' | '18A' | 'autre';
export type PurityFilter = 'any' | 'pure' | 'ultra_pure';

export interface CrystalNotificationCondition {
  colors: CrystalColor[];
}

export interface NestNotificationCondition {
  species?: DragonSpecies[];
  purity?: PurityFilter;
  stats?: DragonStatsFilter[];
}

export interface CustomNotification {
  id: string;
  userId: string;
  serverId: string;
  name: string;
  type: NotificationType;
  enabled: boolean;
  condition: CrystalNotificationCondition | NestNotificationCondition;
  createdAt: number;
  updatedAt: number;
}

// Clan types
export type ClanVisibility = 'public' | 'private';

export interface ClanInvite {
  userId: string;
  invitedBy: string;
  invitedAt: number;
}

export interface Clan {
  id: string;
  serverId: string;
  name: string;
  tag?: string;
  description?: string;
  chiefId: string;
  chieftainIds: string[];
  memberIds: string[];
  visibility: ClanVisibility;
  invites?: ClanInvite[];
  createdAt: number;
  updatedAt: number;
}

// Server types
export interface Server {
  id: string;
  name: string;
  region?: string;
  description?: string;
  isActive: boolean;
  createdAt?: number;
}

// Dragon species configuration
export interface DragonSpeciesConfig {
  name: string;
  color: string;
  gradient: string;
  description: string;
  specialSkin?: string;
  commonSkins: string[];
  available?: boolean;
}

export const DRAGON_SPECIES: Record<DragonSpecies, DragonSpeciesConfig> = {
  'Inferno Ravager': {
    name: 'Inferno Ravager',
    color: 'orange',
    gradient: 'from-orange-500 to-red-600',
    description: 'A fierce fire-breathing dragon with devastating power',
    specialSkin: 'Lava Rock',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Flamme Stalker': {
    name: 'Flamme Stalker',
    color: 'yellow',
    gradient: 'from-yellow-500 to-orange-600',
    description: 'A swift and agile hunter with flame abilities',
    specialSkin: 'Ember Dawn',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Biolumin': {
    name: 'Biolumin',
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-600',
    description: 'A bioluminescent dragon that glows in the dark',
    specialSkin: 'Mythical',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Broodwatcher': {
    name: 'Broodwatcher',
    color: 'green',
    gradient: 'from-green-500 to-emerald-600',
    description: 'A protective dragon known for guarding nests',
    specialSkin: 'Albino',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Blitz Striker': {
    name: 'Blitz Striker',
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-600',
    description: 'A lightning-fast dragon with electric attacks',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Shadow Scale': {
    name: 'Shadow Scale',
    color: 'purple',
    gradient: 'from-purple-500 to-violet-600',
    description: 'A mysterious dragon that lurks in the shadows',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Acid Spitter Drake': {
    name: 'Acid Spitter Drake',
    color: 'lime',
    gradient: 'from-lime-500 to-green-600',
    description: 'A venomous dragon with corrosive acid attacks',
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Singe Crest Wyvern': {
    name: 'Singe Crest Wyvern',
    color: 'red',
    gradient: 'from-red-500 to-pink-600',
    description: 'A powerful wyvern with a fiery crest (Not available in-game)',
    available: false,
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
  'Feathered Zygovo': {
    name: 'Feathered Zygovo',
    color: 'sky',
    gradient: 'from-sky-500 to-blue-600',
    description: 'A unique feathered dragon species (Not available in-game)',
    available: false,
    commonSkins: ['Melastenic', 'Leumelan', 'Leucistic', 'Iconic', 'Crimson', 'Gold'],
  },
};

export const CRYSTAL_COLORS: Record<CrystalColor, string> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  purple: '#a855f7',
  yellow: '#eab308',
  white: '#f3f4f6',
  black: '#1f2937',
};

export const STAT_NAMES: Record<keyof EggStats, string> = {
  lifeExpectancy: 'Life Expectancy',
  scaleThickness: 'Scale Thickness',
  endurance: 'Endurance',
  bileProduction: 'Bile Production',
  biteForce: 'Bite Force',
  power: 'Power',
  strength: 'Strength',
  nutrientAbsorption: 'Nutrient Absorption',
  waterRetention: 'Water Retention',
  toxinTolerance: 'Toxin Tolerance',
  impactResistance: 'Impact Resistance',
  pierceResistance: 'Pierce Resistance',
  fireResistance: 'Fire Resistance',
  frostResistance: 'Frost Resistance',
  plasmaResistance: 'Plasma Resistance',
  lightningResistance: 'Lightning Resistance',
  acidResistance: 'Acid Resistance',
  venomResistance: 'Venom Resistance',
};