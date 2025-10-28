# Dragon Tab Visual Enhancement

## Overview
The dragon tab has been enhanced with personalized visual elements to make each dragon more distinctive and visually appealing.

## Changes Made

### 1. **Personalized Dragon Icons**
Each dragon species now displays a unique SVG icon next to its name:
- **Shadow Scale** → Moon icon 🌙
- **Broodwatcher** → Eye icon 👁️
- **Blitz Striker** → Zap/Lightning icon ⚡
- **Inferno Ravager** → Flame icon 🔥
- **Flamme Stalker** → Flame icon 🔥
- **Biolumin** → Heart icon ❤️
- **Acid Spitter Drake** → Droplet icon 💧
- **Singe Crest Wyvern** → Wind icon 💨
- **Feathered Zygovo** → Bug icon 🐛

### 2. **Skin-Based Card Background Colors**
The dragon card background color now reflects the dragon's skin type:
- **Gold/Leucistic** → Warm amber/gold tint
- **Crimson** → Red tint
- **Leumelan** → Light slate tint
- **Melastenic/Iconic** → Gray tint
- **Albino** → White/light tint
- **Mythical** → Indigo tint
- **Lava Rock/Ember** → Orange tint

### 3. **Color-Coded Badges**
Three badges appear under the dragon name, each with its own color scheme:

#### Species Badge
Each dragon species has a unique badge color:
- **Inferno Ravager, Flamme Stalker** → Red badge
- **Shadow Scale** → Blue badge
- **Blitz Striker** → Yellow badge
- **Biolumin** → Cyan badge
- **Broodwatcher** → Green badge
- **Acid Spitter Drake** → Lime badge
- **Singe Crest Wyvern** → Orange badge
- **Feathered Zygovo** → Indigo badge

#### Gender Badge
- **Male** → Sky blue badge
- **Female** → Rose/pink badge

#### Growth Badge (Adult)
- **Adult** → Amber badge

### 4. **Preserved Information Display**
All other dragon information (Skin, Dominant, Purity, Stats, Notes) remains in consistent colors to avoid visual distraction and allow users to focus on the data.

## Files Modified

### `/src/lib/dragonUtils.ts` (NEW)
A new utility file containing helper functions:
- `getDragonIcon(species)` - Returns the appropriate icon component for each species
- `getSpeciesIconColor(species)` - Returns hex color for the species icon
- `getSpeciesBadgeColor(species)` - Returns background, text, and border colors for species badge
- `getGenderBadgeColor(gender)` - Returns colors for gender badge
- `getGrowthBadgeColor()` - Returns colors for growth/age badge
- `getSkinBgColor(skin)` - Returns background color class based on skin type
- `getSkinBorderColor(skin)` - Returns border color class based on skin type

### `/src/components/dragons/DragonCard.tsx` (MODIFIED)
Updated to use:
- Personalized dragon icons instead of generic flame icon
- New utility functions for color mapping
- Colored badges with proper styling for species, gender, and growth
- Skin-based card background and border colors
- Inline styles for dynamic icon colors (avoiding Tailwind limitations)

## Visual Benefits

✨ **Enhanced Clarity** - Each dragon species is instantly recognizable by its icon
✨ **Better Organization** - Color-coded badges make information easier to scan
✨ **Aesthetic Appeal** - Skin-based backgrounds create visual harmony with the card content
✨ **Reduced Cognitive Load** - Consistent colors for secondary information prevent distraction

## Dark Mode Support
All colors have been carefully chosen to work in both light and dark modes using Tailwind's dark: variants.

## Customization
To adjust colors or icons in the future, modify the `dragonUtils.ts` file:
- Update the switch statements in `getDragonIcon()` to change icons
- Update the color maps in `getSpeciesIconColor()` to change icon colors
- Update the color objects in badge functions to change badge colors
- Update the skin color functions to change background colors