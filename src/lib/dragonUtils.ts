import { DragonSpecies } from '@/types';
import { 
  Moon, Eye, Zap, Flame, Droplet, Bug, Wind, Heart, LucideIcon 
} from 'lucide-react';

/**
 * Detect if dark mode is active
 */
export function isDarkMode(): boolean {
  if (typeof document === 'undefined') return true; // Default to dark for SSR
  return document.documentElement.classList.contains('dark');
}

/**
 * Get the icon component for a dragon species
 */
export function getDragonIcon(species: DragonSpecies): LucideIcon {
  switch (species) {
    case 'Shadow Scale':
      return Moon;
    case 'Broodwatcher':
      return Eye;
    case 'Blitz Striker':
      return Zap;
    case 'Inferno Ravager':
    case 'Flamme Stalker':
      return Flame;
    case 'Biolumin':
      return Heart;
    case 'Acid Spitter Drake':
      return Droplet;
    case 'Singe Crest Wyvern':
      return Wind;
    case 'Feathered Zygovo':
      return Bug;
    default:
      return Heart;
  }
}

/**
 * Get the hex color for a dragon species (for inline styles)
 */
export function getSpeciesIconColor(species: DragonSpecies): string {
  const colorMap: Record<string, string> = {
    'Inferno Ravager': '#f97316', // orange-500
    'Flamme Stalker': '#eab308', // yellow-500
    'Biolumin': '#06b6d4', // cyan-500
    'Broodwatcher': '#22c55e', // green-500
    'Blitz Striker': '#3b82f6', // blue-500
    'Shadow Scale': '#a855f7', // purple-500
    'Acid Spitter Drake': '#84cc16', // lime-500
    'Singe Crest Wyvern': '#ea580c', // orange-600
    'Feathered Zygovo': '#4f46e5', // indigo-500
  };
  
  return colorMap[species] || '#6366f1'; // default indigo
}

/**
 * Get the color class for a dragon species badge
 */
export function getSpeciesBadgeColor(species: DragonSpecies): {
  bg: string;
  text: string;
  border: string;
} {
  switch (species) {
    case 'Inferno Ravager':
      return { bg: 'bg-red-100 dark:bg-red-950', text: 'text-red-700 dark:text-red-300', border: 'border-red-300 dark:border-red-700' };
    case 'Flamme Stalker':
      return { bg: 'bg-red-100 dark:bg-red-950', text: 'text-red-700 dark:text-red-300', border: 'border-red-300 dark:border-red-700' };
    case 'Shadow Scale':
      return { bg: 'bg-blue-100 dark:bg-blue-950', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-300 dark:border-blue-700' };
    case 'Blitz Striker':
      return { bg: 'bg-yellow-100 dark:bg-yellow-950', text: 'text-yellow-700 dark:text-yellow-300', border: 'border-yellow-300 dark:border-yellow-700' };
    case 'Biolumin':
      return { bg: 'bg-cyan-100 dark:bg-cyan-950', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-300 dark:border-cyan-700' };
    case 'Broodwatcher':
      return { bg: 'bg-green-100 dark:bg-green-950', text: 'text-green-700 dark:text-green-300', border: 'border-green-300 dark:border-green-700' };
    case 'Acid Spitter Drake':
      return { bg: 'bg-lime-100 dark:bg-lime-950', text: 'text-lime-700 dark:text-lime-300', border: 'border-lime-300 dark:border-lime-700' };
    case 'Singe Crest Wyvern':
      return { bg: 'bg-orange-100 dark:bg-orange-950', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-300 dark:border-orange-700' };
    case 'Feathered Zygovo':
      return { bg: 'bg-indigo-100 dark:bg-indigo-950', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-300 dark:border-indigo-700' };
    default:
      return { bg: 'bg-gray-100 dark:bg-gray-950', text: 'text-gray-700 dark:text-gray-300', border: 'border-gray-300 dark:border-gray-700' };
  }
}

/**
 * Get the color class for gender badge
 */
export function getGenderBadgeColor(gender: 'male' | 'female'): {
  bg: string;
  text: string;
  border: string;
} {
  if (gender === 'male') {
    return {
      bg: 'bg-sky-100 dark:bg-sky-950',
      text: 'text-sky-700 dark:text-sky-300',
      border: 'border-sky-300 dark:border-sky-700'
    };
  } else {
    return {
      bg: 'bg-rose-100 dark:bg-rose-950',
      text: 'text-rose-700 dark:text-rose-300',
      border: 'border-rose-300 dark:border-rose-700'
    };
  }
}

/**
 * Get the color class for growth/age badge
 */
export function getGrowthBadgeColor(): {
  bg: string;
  text: string;
  border: string;
} {
  return {
    bg: 'bg-amber-100 dark:bg-amber-950',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-300 dark:border-amber-700'
  };
}

/**
 * Get the skin color gradient for the top bar of the card (theme-aware)
 */
export function getSkinTopBarGradient(skin: string): string {
  const skinLower = skin.toLowerCase();
  const darkMode = isDarkMode();
  
  // Gold skins - gold gradient
  if (skinLower.includes('gold')) {
    return darkMode ? 'from-amber-400 to-yellow-500' : 'from-amber-500 to-yellow-600';
  }
  
  // Leucistic skins - white/light gradient
  if (skinLower.includes('leuc') || skinLower === 'leucistic') {
    return darkMode ? 'from-gray-100 to-gray-300' : 'from-gray-400 to-gray-600';
  }
  
  // Crimson skins - red gradient
  if (skinLower.includes('crim') || skinLower === 'crimson') {
    return darkMode ? 'from-red-500 to-rose-600' : 'from-red-600 to-rose-700';
  }
  
  // Leumelan - slate gradient
  if (skinLower.includes('leum')) {
    return darkMode ? 'from-slate-400 to-slate-600' : 'from-slate-600 to-slate-800';
  }
  
  // Melastenic - dark/black gradient
  if (skinLower.includes('melas')) {
    return darkMode ? 'from-gray-800 to-gray-950' : 'from-gray-700 to-gray-900';
  }
  
  // Iconic - light blue gradient
  if (skinLower === 'iconic') {
    return darkMode ? 'from-blue-300 to-cyan-400' : 'from-blue-500 to-cyan-600';
  }
  
  // Albino - light gradient
  if (skinLower.includes('albin')) {
    return darkMode ? 'from-gray-200 to-gray-400' : 'from-gray-500 to-gray-700';
  }
  
  // Mythical - indigo gradient
  if (skinLower.includes('myth')) {
    return darkMode ? 'from-indigo-500 to-purple-600' : 'from-indigo-600 to-purple-700';
  }
  
  // Lava Rock / special skins
  if (skinLower.includes('lava') || skinLower.includes('ember') || skinLower.includes('rock')) {
    return darkMode ? 'from-orange-500 to-red-600' : 'from-orange-600 to-red-700';
  }
  
  // Default
  return darkMode ? 'from-gray-400 to-gray-600' : 'from-gray-600 to-gray-800';
}

/**
 * Get the skin color background for the card
 */
export function getSkinBgColor(skin: string): string {
  // Keep cards in default background color (black/dark) - only top bar shows skin color
  return 'bg-card';
}

/**
 * Get the hex color for the skin name text (matches the top bar gradient, theme-aware)
 */
export function getSkinTextColor(skin: string): string {
  const skinLower = skin.toLowerCase();
  const darkMode = isDarkMode();
  
  // Gold skins - gold color
  if (skinLower.includes('gold')) {
    return darkMode ? '#f59e0b' : '#d97706'; // amber-500 / amber-600
  }
  
  // Leucistic skins - white/gray color (inverted for light mode)
  if (skinLower.includes('leuc') || skinLower === 'leucistic') {
    return darkMode ? '#ffffff' : '#4b5563'; // white / gray-700
  }
  
  // Crimson skins - red color
  if (skinLower.includes('crim') || skinLower === 'crimson') {
    return darkMode ? '#ef4444' : '#dc2626'; // red-500 / red-600
  }
  
  // Leumelan - slate color
  if (skinLower.includes('leum')) {
    return darkMode ? '#64748b' : '#475569'; // slate-500 / slate-700
  }
  
  // Melastenic - black/dark color
  if (skinLower.includes('melas')) {
    return darkMode ? '#1f2937' : '#111827'; // gray-800 / gray-900
  }
  
  // Iconic - light blue color
  if (skinLower === 'iconic') {
    return darkMode ? '#60a5fa' : '#2563eb'; // blue-400 / blue-600
  }
  
  // Albino - gray color
  if (skinLower.includes('albin')) {
    return darkMode ? '#9ca3af' : '#6b7280'; // gray-400 / gray-500
  }
  
  // Mythical - indigo color
  if (skinLower.includes('myth')) {
    return darkMode ? '#6366f1' : '#4f46e5'; // indigo-500 / indigo-600
  }
  
  // Lava Rock / special skins - orange color
  if (skinLower.includes('lava') || skinLower.includes('ember') || skinLower.includes('rock')) {
    return darkMode ? '#f97316' : '#ea580c'; // orange-500 / orange-600
  }
  
  // Default
  return darkMode ? '#6b7280' : '#4b5563'; // gray-500 / gray-700
}