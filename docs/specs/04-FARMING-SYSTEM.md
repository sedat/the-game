# Farming System Specification

## Overview
Complete crop farming system including soil preparation (tilling), seed planting, watering, multi-stage crop growth, quality system, seasonal restrictions, and harvesting.

## Current Implementation

### Files
- `src/game/systems/FarmingSystem.ts` - Core farming mechanics
- `src/game/data/CropRegistry.ts` - 15 crop definitions
- `src/game/data/SeasonRegistry.ts` - 4 seasons
- `src/game/data/TileRegistry.ts` - Farming tiles (tilled, watered, crop stages)
- `src/game/systems/TimeManager.ts` - Day progression for crop growth

### Architecture

#### Farming Pipeline
```
1. Till soil (Hoe tool on grass/dirt)
   ↓
2. Plant seeds (Face tilled soil, have seeds in hotbar)
   ↓
3. Water daily (Watering can on planted crops)
   ↓
4. Wait for growth (Days based on crop type)
   ↓
5. Harvest (When crop reaches stage 4)
   ↓
6. Optional: Regrow (Some crops produce multiple harvests)
```

#### Crop State Management
```typescript
interface CropState {
  cropType: CropType
  plantedDay: number          // Which day it was planted
  plantedSeason: Season       // Which season it was planted
  currentStage: number        // 1-4 (visual growth stages)
  position: GridPosition
  watered: boolean            // Watered today?
  fertilizer: number          // 0=none, 1=basic, 2=quality, 3=deluxe
  daysSinceWatered: number    // Counts days without water
  harvestCount: number        // For regrowing crops
}

// Stored in Map<string, CropState> using "x,y" as key
private crops: Map<string, CropState>
```

### Tilling System

#### Tillable Tiles
```typescript
// Can till grass and dirt tiles
isTillable(tileIndex): boolean {
  return tileIndex === GRASS || tileIndex === DIRT
}

// On till action
1. Check player has hoe equipped
2. Check facing tile is tillable
3. Check no object on tile
4. Consume stamina
5. Change ground tile to TILLED_SOIL
6. Show till animation/particles
7. Emit 'tilled' event (for multiplayer sync)
```

#### Tilling Visual Feedback
```typescript
// Dirt-colored particles on till
particles: {
  count: 4,
  colors: [0x6b4d35, 0x8c6845],  // Brown tones
  pattern: 'horizontal spread'
}

// Hoe swing animation
player.sprite scale/rotate slightly
```

### Planting System

#### Planting Flow
```typescript
onPlantAction() {
  // Validation
  if (!hasSeeds) return error "No seeds!"
  if (!isTilledSoil(facingTile)) return error "Need tilled soil!"
  if (hasCropAt(facingTile)) return error "Already planted!"
  if (!canGrowInSeason(cropType, currentSeason)) return error "Wrong season!"

  // Create crop state
  crop = {
    cropType: seedType → cropType,
    plantedDay: currentDay,
    plantedSeason: currentSeason,
    currentStage: 1,
    position: facingTile,
    watered: false,
    fertilizer: 0,
    daysSinceWatered: 0,
    harvestCount: 0
  }

  // Update world
  removeItemFromInventory(seedItem, 1)
  setObjectTile(facingTile, CROP_STAGE_1)
  storeCropState(facingTile, crop)
  emit('planted', crop)
}
```

### Watering System

#### Watering Mechanics
```typescript
onWaterAction() {
  if (!hasWateringCan) return

  // Get tiles to water (depends on tool tier)
  tiles = getWaterArea(facingTile, wateringCan.tier)
  // Basic: 1 tile
  // Copper: 3 tiles (row)
  // Iron: 3x3 grid
  // Gold: 5x3 grid
  // Iridium: 6x3 grid

  for tile in tiles:
    if (hasCrop(tile)):
      crop = getCropState(tile)
      crop.watered = true
      crop.daysSinceWatered = 0
      setGroundTile(tile, WATERED_SOIL)  // Visual feedback
      createWaterParticles(tile)
      consumeStamina(wateringCanCost)

  playWaterSound()
}
```

#### Watered Tile Visual
```typescript
// WATERED_SOIL is darker brown
Normal tilled: 0x6b4d35
Watered tilled: 0x4a3525 (darker)

// Water particle effect
particles: {
  color: 0x4a9cb8 (blue),
  count: 3,
  fall from top to bottom,
  duration: 400ms
}
```

### Crop Growth System

#### Growth Calculation
```typescript
// Called every day at 6 AM (TimeManager)
onNewDay() {
  for each crop in crops:
    // Check if withered (not watered)
    if (crop.daysSinceWatered >= 3):
      witherCrop(crop)
      continue

    // Check season transition (kills crop if wrong season)
    if (currentSeason != crop.plantedSeason):
      if (!canGrowInSeason(crop.cropType, currentSeason)):
        witherCrop(crop)
        continue

    // Calculate growth
    if (crop.watered):
      daysSincePlanted = currentDay - crop.plantedDay
      daysPerStage = cropDef.daysToGrow / 4
      newStage = floor(daysSincePlanted / daysPerStage) + 1
      newStage = clamp(newStage, 1, 4)

      if (newStage != crop.currentStage):
        crop.currentStage = newStage
        updateCropSprite(crop)

      // Reset watered status for next day
      crop.watered = false
      setGroundTile(crop.position, TILLED_SOIL)  // Back to dry
    else:
      crop.daysSinceWatered++
}
```

#### Growth Stages
```typescript
// Visual stages (4 stages for all crops)
Stage 1: Small sprout (CROP_STAGE_1)
Stage 2: Growing plant (CROP_STAGE_2)
Stage 3: Almost mature (CROP_STAGE_3)
Stage 4: Ready to harvest (CROP_READY)

// Days to reach stage 4 varies by crop
Parsnip: 4 days  (1 day per stage)
Potato: 6 days   (1.5 days per stage)
Cauliflower: 12 days (3 days per stage)
Melon: 12 days
Tomato: 11 days (then regrows every 4 days)
```

### Harvesting System

#### Harvest Flow
```typescript
onHarvestCrop() {
  crop = getCropState(facingTile)

  if (crop.currentStage < 4):
    return  // Not ready

  // Calculate quality
  quality = calculateQuality(crop)

  // Calculate yield
  yieldCount = random(cropDef.harvestYield.min, cropDef.harvestYield.max)

  // Add to inventory
  for i in 0..yieldCount:
    addItem(cropDef.harvestItem, 1, quality)

  // Handle regrowing crops
  if (cropDef.regrowDays > 0):
    // Reset to stage 3, will regrow to stage 4
    crop.currentStage = 3
    crop.plantedDay = currentDay
    crop.harvestCount++
    setObjectTile(crop.position, CROP_STAGE_3)
  else:
    // Remove crop, leave tilled soil
    removeCrop(crop.position)
    setObjectTile(crop.position, EMPTY)
    setGroundTile(crop.position, TILLED_SOIL)

  // Feedback
  createHarvestParticles(crop.position, cropColor)
  showFloatingText(`+${yieldCount} ${cropDef.name}`)
  playHarvestSound()
}
```

### Quality System

#### Quality Tiers
```typescript
enum CropQuality {
  NORMAL = 'normal',    // 1.0x sell price
  SILVER = 'silver',    // 1.25x sell price
  GOLD = 'gold',        // 1.5x sell price
  IRIDIUM = 'iridium'   // 2.0x sell price
}
```

#### Quality Calculation
```typescript
calculateQuality(crop: CropState): CropQuality {
  const cropDef = getCropDefinition(crop.cropType)
  const rand = Math.random()

  // Fertilizer bonus
  const bonus = crop.fertilizer * 0.1

  // Check from highest to lowest quality
  if (rand < cropDef.qualityChance.iridium + bonus * 0.3):
    return CropQuality.IRIDIUM

  if (rand < cropDef.qualityChance.gold + bonus * 0.5):
    return CropQuality.GOLD

  if (rand < cropDef.qualityChance.silver + bonus):
    return CropQuality.SILVER

  return CropQuality.NORMAL
}

// Base quality chances (per crop)
Parsnip: { silver: 0.10, gold: 0.05, iridium: 0.01 }
Cauliflower: { silver: 0.15, gold: 0.08, iridium: 0.03 }
Melon: { silver: 0.15, gold: 0.10, iridium: 0.04 }
// Higher-value crops = better quality chances
```

### Seasonal Crops

#### Season Definitions
```typescript
enum Season {
  SPRING = 'spring',
  SUMMER = 'summer',
  FALL = 'fall',
  WINTER = 'winter'
}

// 28 days per season
// Season transition happens at day 29 → day 1 of next season
```

#### Crop Season Restrictions
```typescript
// Spring crops
Parsnip, Potato, Cauliflower, Tulip, Carrot, Strawberry

// Summer crops
Melon, Tomato, Corn, Sunflower, Wheat

// Fall crops
Pumpkin, Eggplant, Cranberry, Wheat, Carrot

// Multi-season
Corn: Summer + Fall
Sunflower: Summer + Fall
Wheat: Summer + Fall
Carrot: Spring + Fall

// Special (greenhouse/all-season)
Ancient Fruit: Spring + Summer + Fall
```

#### Season Transition Behavior
```typescript
// On season change (day 1 of new season)
for each crop:
  if (!canGrowInSeason(crop.cropType, newSeason)):
    // Wither crops that can't grow in new season
    witherCrop(crop)
    setObjectTile(crop.position, WITHERED_CROP)
  else:
    // Multi-season crops continue growing
    continue
```

### Fertilizer System (Planned, not fully implemented)

#### Fertilizer Types
```typescript
enum Fertilizer {
  NONE = 0,
  BASIC = 1,        // +10% quality chance
  QUALITY = 2,      // +20% quality chance
  DELUXE = 3,       // +30% quality chance
  SPEED_GRO = 4     // -25% growth time
}

// Apply before planting
applyFertilizer(tilePos, fertilizerType) {
  if (!isTilledSoil(tilePos)) return

  setFertilizerState(tilePos, fertilizerType)
  visualIndicator(tilePos, fertilizerType)  // Sparkles or color tint
}
```

## Current Issues & Polish Needed

### Visual Feedback
- [ ] Tilled soil looks too similar to regular dirt
- [ ] Watered soil indication too subtle
- [ ] Crop sprites don't show quality indicators
- [ ] No visual for fertilized soil
- [ ] Withered crops could be more obvious

### Game Feel
- [ ] No animation when crops grow overnight
- [ ] Watering feels bland (no satisfying splash)
- [ ] Planting has no feedback
- [ ] Harvest particles are generic (not crop-specific)

### Balance Issues
- [ ] Growth times feel slow early game
- [ ] No benefit to watering more than daily
- [ ] Fertilizer system incomplete
- [ ] Quality chances too low (mostly normal quality)

### Usability
- [ ] Hard to tell which crops are watered
- [ ] Can't see days until harvest
- [ ] No visual indicator for regrowing crops
- [ ] Season transition wipes all crops (harsh)

## Polish Requirements

### 1. Enhanced Visual Feedback
```typescript
// Tilled soil pattern
TILLED_SOIL: {
  baseColor: 0x6b4d35,
  pattern: 'horizontal lines' (furrows),
  texture: Add subtle striping
}

// Watered soil
WATERED_SOIL: {
  baseColor: 0x4a3525 (darker),
  shine: Add water droplet sparkles,
  particles: Occasional steam/evaporation
}

// Fertilized soil indicator
drawFertilizerGlow(tilePos, fertilizer) {
  colors: {
    BASIC: 0x00ff00 (green),
    QUALITY: 0x0000ff (blue),
    DELUXE: 0xff00ff (purple)
  }
  effect: Subtle pulsing glow around edges
}
```

### 2. Crop-Specific Particles
```typescript
// Harvest particles match crop
PARSNIP: { colors: [0xf5deb3], shape: 'root' }
TOMATO: { colors: [0xff6347, 0x228b22], shape: 'burst' }
MELON: { colors: [0xff69b4, 0x90ee90], shape: 'large chunks' }
WHEAT: { colors: [0xf4a460], shape: 'grain scatter' }

// Quality sparkles
if (quality >= SILVER):
  addQualitySparkles(position, quality)
  sparkleColors: {
    SILVER: 0xc0c0c0,
    GOLD: 0xffd700,
    IRIDIUM: 0xff00ff
  }
```

### 3. Growth Animation
```typescript
// Morning growth event (6 AM)
if (cropStageIncreased):
  // Pop-up animation
  tween cropSprite:
    scale: 0.8 -> 1.2 -> 1.0
    duration: 400ms
    ease: 'Back.easeOut'

  // Sparkle burst
  particles around crop (green, growth-themed)

  // Sound effect
  playSound('plant_grow')
```

### 4. Watering Improvement
```typescript
// Enhanced watering feedback
onWater(tiles):
  for tile in tiles:
    // Water splash animation
    sprite = createWaterSplash(tile)
    tween sprite:
      scale: 0 -> 1.5 -> 0
      alpha: 1.0 -> 0
      duration: 500ms

    // Soil darkens with transition
    tween groundTile color:
      from: TILLED_COLOR -> WATERED_COLOR
      duration: 300ms

    // Sound: satisfying splash/pour
    playWaterSound(pitch: random(0.9, 1.1))
```

### 5. Crop Info Display
```typescript
// When hovering over/facing crop
showCropInfo(crop) {
  panel = createInfoPanel(crop.position)
  panel.text = `
    ${cropDef.name}
    Stage: ${crop.currentStage}/4
    Days to harvest: ${daysRemaining}
    Watered: ${crop.watered ? '✓' : '✗'}
    Quality chance: ${qualityChance}%
  `
  panel.fadeIn(200ms)
}
```

### 6. Regrowing Crop Indicator
```typescript
// Visual difference for crops that regrow
if (cropDef.regrowDays > 0):
  // Add small icon or color tint
  drawRegrowIcon(crop.position)
  icon: '↻' or small circular arrow
  color: 0x22c55e (green)
  position: top-right corner of tile
```

## Testing Requirements

### Automated Tests
- [ ] All crop types plant and grow correctly
- [ ] Season restrictions enforced
- [ ] Watering affects growth
- [ ] Quality calculation within expected ranges
- [ ] Regrowing crops work correctly

### Manual Testing Scenarios
1. **Full Crop Cycle**
   - Spring Day 1: Till soil, plant parsnip seeds
   - Water daily for 4 days
   - Day 5: Parsnip ready, harvest
   - Verify: +1 Parsnip in inventory, tilled soil remains

2. **Season Transition**
   - Spring Day 25: Plant cauliflower (12 day crop)
   - Day 29: Season changes to Summer
   - Verify: Cauliflower withers (wrong season)

3. **Regrowing Crop**
   - Plant tomato (11 days + 4 day regrow)
   - Day 12: Harvest first tomato
   - Water for 4 more days
   - Day 16: Harvest second tomato
   - Verify: Multiple harvests from same plant

4. **Quality System**
   - Plant 20 melons
   - Harvest all when ready
   - Verify: Mix of qualities (mostly Normal, some Silver/Gold/Iridium)

5. **Multi-Season Crop**
   - Plant corn in Summer Day 1
   - Water until Fall transition
   - Verify: Corn continues growing in Fall (not withered)

### Performance Benchmarks
- 100+ crops growing: 60 FPS maintained
- Daily update completes in < 50ms
- Multiplayer sync for crop states < 100ms
- No memory leaks from crop state storage

## API Reference

### FarmingSystem
```typescript
class FarmingSystem {
  constructor(
    scene: Phaser.Scene,
    player: Player,
    tileManager: TileManager,
    timeManager: TimeManager
  )

  setCurrentTool(tool: ToolType): void
  tryTill(): boolean
  tryPlant(seedItem: ItemType): boolean
  tryWater(): boolean
  tryHarvest(): boolean

  getCropAt(pos: GridPosition): CropState | null
  onDayChange(day: number): void
  onSeasonChange(season: Season): void

  // Events
  events.on('tilled', (pos: GridPosition) => void)
  events.on('planted', (crop: CropState) => void)
  events.on('watered', (positions: GridPosition[]) => void)
  events.on('harvested', (crop: CropState, quality: CropQuality) => void)
  events.on('crop-grown', (crop: CropState) => void)
}
```

### CropRegistry
```typescript
function getCropDefinition(cropType: CropType): CropDefinition
function canGrowInSeason(cropType: CropType, season: Season): boolean
function getDaysPerStage(cropType: CropType): number
function calculateQuality(crop: CropDefinition, fertilizer: number): CropQuality
function getSellPrice(cropType: CropType, quality: CropQuality): number
```

## Configuration

### Growth Times
```typescript
// Fast crops (< 1 week)
Parsnip: 4 days
Potato: 6 days
Wheat: 4 days
Carrot: 3 days

// Medium crops (1-2 weeks)
Tomato: 11 days
Tulip: 6 days
Eggplant: 5 days
Cranberry: 7 days

// Slow crops (2+ weeks)
Cauliflower: 12 days
Melon: 12 days
Pumpkin: 13 days
Corn: 14 days
Ancient Fruit: 28 days
```

### Regrow Crops
```typescript
Tomato: 4 days between harvests
Corn: 4 days
Eggplant: 5 days
Cranberry: 5 days
Strawberry: 4 days
Ancient Fruit: 7 days
```

## Success Criteria

### Gameplay
- ✓ Farming feels rewarding and intuitive
- ✓ Visual feedback clear at all stages
- ✓ Seasonal planning adds strategy
- ✓ Quality system provides excitement

### Balance
- ✓ Growth times feel appropriate
- ✓ Watering requirement not tedious
- ✓ Quality distribution fair
- ✓ Regrowing crops worth the wait

### Visual Quality
- ✓ Crops clearly distinguishable by stage
- ✓ Watered soil obviously different
- ✓ Growth animations delightful
- ✓ Harvest effects satisfying

### Technical
- ✓ No performance issues with many crops
- ✓ Multiplayer state syncs correctly
- ✓ Save/load preserves crop states
- ✓ No bugs with season transitions
