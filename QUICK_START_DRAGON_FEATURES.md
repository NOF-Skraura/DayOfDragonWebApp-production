# Quick Start Guide - Enhanced Dragon Features

## Creating Your First Dragon

When you click **"Add Your First Dragon"** button, you'll see the enhanced form with these sections:

### Step 1: Dragon Name
- Enter your dragon's name (1-50 characters)
- Example: "Flameheart", "Blizzard", "Sunrise"

### Step 2: Species & Gender Selection
- **Species Dropdown**: Choose from 7 available species
  - ✅ Available: Inferno Ravager, Flamme Stalker, Biolumin, Broodwatcher, Blitz Striker, Shadow Scale, Acid Spitter Drake
  - ⚠️ Unavailable (grayed out): Singe Crest Wyvern, Feathered Zygovo
  
- **Gender Selection**: Choose Male (♂) or Female (♀)

### Step 3: Skin Selection
- A dropdown list will appear with skins for your chosen species
- Available skins: Melastenic, Leumelan, Leucistic, Iconic, Crimson, Gold
- **Tip**: Skin selection updates when you change the species

### Step 4: Advanced Attributes

#### Dominant (Dom) Toggle
- Click the toggle button to set your dragon as Dominant or not
- **ON**: Dragon has dominant genes (blue highlight)
- **OFF**: Dragon is non-dominant (gray highlight)

#### Purity Selection
- Choose one of three options:
  - **None**: Regular dragon
  - **Pure**: Pure dragon
  - **Ultra-Pure (U.P.)**: Ultra-pure dragon
- This field is optional and defaults to "None"

#### Stats Selection (Optional)
- Click the stat grade button that matches your dragon:
  - **18A+**: Highest tier stats
  - **18A**: High tier stats
  - **A++**: Advanced stats
  - **else**: Standard stats (default)
- Choose based on your in-game dragon stats

### Step 5: Additional Options
- ✓ **Adult Dragon**: Check if this is an adult dragon (not a baby/juvenile)
- ⭐ **Favorite**: Mark this dragon as a favorite with a heart icon

### Step 6: Notes (Optional)
- Add breeding information
- Record where you found the dragon
- Note any special characteristics
- Up to 500 characters

## Viewing Your Dragons

When you add dragons to your collection, the dragon cards display all your information:

- **Dragon Name** with species icon
- **Species Badge** and **Gender Badge** (with symbols ♂/♀)
- **Skin** information box (if set)
- **Dominant** indicator (blue box with ✓ Dom)
- **Purity** information (U.P., Pure, or —)
- **Stats Grade** (18A+, 18A, A++, or not shown if "else")
- **Adult** badge (if adult)
- **Favorite** heart icon (if marked)
- **Notes** section
- **Edit** and **Delete** buttons

## Editing Dragons

Click the **Edit** button on any dragon card to:
- Update any of the fields above
- Change species (and skin will update accordingly)
- Modify purity, stats, or dominant status
- Update notes or other attributes

All your existing dragon data will be preserved during edits.

## Filtering Dragons

Use the **Filters** button to search your dragon collection by:
- **Species**: Filter to see only dragons of a specific species
- **Gender**: View only male or female dragons

You can also search dragons by name using the search bar.

## Field Requirements

### Must Fill In:
- ✅ Dragon Name (required)
- ✅ Species (required)
- ✅ Gender (required)
- ✅ Skin (required)

### Optional Fields:
- ⭐ Skin is required for all dragons (pick from the list for the species)
- Dominant status (defaults to OFF)
- Purity (defaults to None)
- Stats (defaults to else)
- Adult/Favorite flags
- Notes

## Database Migration

If you had dragons created before this update:

1. The system will automatically handle missing values
2. All existing dragons will still appear in your collection
3. You can edit old dragons to add the new information
4. New dragons must have all required fields

## Tips & Tricks

1. **Quick Species Change**: Changing species will clear the skin selection, so you'll need to select a new skin for the new species

2. **Color Coding**: Dragon card attributes use color coding:
   - Blue = Dominant status
   - Purple = Purity level
   - Green = Stats grade

3. **Skin Variations**: Each species has specific available skins. Change your species if you want to see different skin options

4. **Save Space**: Use short, descriptive names to keep dragon names clean

5. **Organization**: Use the Notes field to record important breeding information or genetic combinations

## Troubleshooting

### "Skin is required" error
- Make sure you've selected a skin from the dropdown before submitting

### Skin dropdown is empty
- This should not happen, but if it does:
  1. Try changing to a different species and back
  2. Refresh the page
  3. Contact support if the issue persists

### Can't select unavailable species
- Singe Crest Wyvern and Feathered Zygovo are grayed out and cannot be selected
- These species are marked as "Not available in-game for now"
- You'll be able to select them once they're available

### Dragon card not showing new info
- New fields only appear if you've set them
- Reload the page if you just created/edited a dragon
- The Dominant badge only shows when dominant is ON
- Purity only shows if not set to "None"
- Stats only show if not set to "else"

## API for Developers

When creating/updating dragons via API, include:

```json
{
  "name": "String (required)",
  "species": "String (required)",
  "gender": "male|female (required)",
  "skin": "String (required)",
  "isDominant": Boolean (optional, defaults to false),
  "purity": "none|pure|ultra_pure (optional)",
  "stats": "18A+|18A|A++|else (optional)",
  "isAdult": Boolean (optional),
  "isFavorite": Boolean (optional),
  "notes": "String (optional)",
  "serverId": "String (required)"
}
```