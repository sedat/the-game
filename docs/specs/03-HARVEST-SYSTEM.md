# Resource Harvesting System Specification

## Overview
Hold-to-harvest mechanic with visual progress bar, tool requirements, particle effects, and resource collection for trees, rocks, bushes, and other world objects.

## Current Implementation

### Files
- `src/game/systems/HarvestSystem.ts` - Core harvesting logic
- `src/game/data/TileRegistry.ts` - Harvestable tile definitions
- `src/game/data/ToolRegistry.ts` - Tool effectiveness system
- `src/game/data/ItemRegistry.ts` - Resource item drops

### Architecture

#### Hold-to-Harvest Mechanic
```typescript
// E key held down = harvest progress
// E key released = cancel harvest

HarvestAction {
  tilePos: GridPosition
  totalTime: number      // Base time from tile definition
  elapsed: number        // Current progress
  tileIndex: number      // Tile being harvested
  toolUsed: ToolType     // Tool in use
}
```

#### Core Flow
```
Player faces harvestable tile
  ↓
Press & hold E key
  ↓
HarvestSystem.startHarvest()
  ↓
Check: Can harvest? (walkable, harvestable, correct tool)
  ↓
Check: Has stamina? (consumes based on tool)
  ↓
Start progress timer (adjusted by tool speed multiplier)
  ↓
Update progress bar every frame
  ↓
On completion:
  - Change tile to harvested state
  - Emit 'harvest' event with resource info
  - Create particle burst
  - Play sound effect (via AudioManager)
  - Screen shake
  - Show "+1 Resource" floating text
```

### Harvestable Resources

#### Resource Types
```typescript
enum ResourceType {
  TREE = 'tree',
  ROCK = 'rock',
  BUSH = 'bush',
  CROP = 'crop'
}
```

#### Resource Properties
| Resource | Tool Required | Base Time | Health | Drop | Harvested State |
|----------|--------------|-----------|--------|------|-----------------|
| Tree | Axe | 2000ms | 3 hits | Wood (1-3) | Tree Stump |
| Rock | Pickaxe | 3000ms | 5 hits | Stone (1-3) | Rubble |
| Bush | Hand/Scythe | 1000ms | 1 hit | Berry (1-2) | Small Plant |
| Pine Tree | Axe | 2200ms | 3 hits | Wood (2-3) | Tree Stump |
| Copper Ore | Pickaxe (Copper+) | 3500ms | 6 hits | Copper Ore (1) | Rubble |
| Iron Ore | Pickaxe (Iron+) | 4000ms | 7 hits | Iron Ore (1) | Rubble |
| Gold Ore | Pickaxe (Gold+) | 5000ms | 8 hits | Gold Ore (1) | Rubble |
| Mushroom | Hand | 800ms | 1 hit | Mushroom | Empty |
| Cactus | Hand | 1500ms | 2 hits | Fiber | Empty |

### Tool System

#### Tool Types & Tiers
```typescript
enum ToolType {
  HAND = 'hand',
  AXE = 'axe',
  COPPER_AXE = 'copper_axe',
  IRON_AXE = 'iron_axe',
  GOLD_AXE = 'gold_axe',
  IRIDIUM_AXE = 'iridium_axe',
  // ... similar for PICKAXE, HOE, WATERING_CAN
}

interface ToolDefinition {
  name: string
  category: 'axe' | 'pickaxe' | 'hoe' | 'watering_can' | 'hammer'
  tier: number  // 0=basic, 1=copper, 2=iron, 3=gold, 4=iridium
  harvestSpeedMultiplier: number  // Higher = faster
  staminaCost: number
  canHarvest: ResourceType[]
}
```

#### Tool Effectiveness
```typescript
// ToolRegistry.ts
TOOL_DEFINITIONS = {
  [ToolType.HAND]: {
    tier: 0,
    harvestSpeedMultiplier: 1.0,
    staminaCost: 2,
    canHarvest: [ResourceType.BUSH]  // Can only pick bushes
  },

  [ToolType.AXE]: {
    tier: 0,
    harvestSpeedMultiplier: 1.0,
    staminaCost: 2,
    canHarvest: [ResourceType.TREE]
  },

  [ToolType.COPPER_AXE]: {
    tier: 1,
    harvestSpeedMultiplier: 1.25,  // 25% faster
    staminaCost: 2,
    canHarvest: [ResourceType.TREE]
  },

  [ToolType.IRON_AXE]: {
    tier: 2,
    harvestSpeedMultiplier: 1.5,   // 50% faster
    staminaCost: 2,
    canHarvest: [ResourceType.TREE]
  },
  // ...
}

// Adjusted harvest time
actualTime = baseTime / tool.harvestSpeedMultiplier
// Iron Axe on tree: 2000ms / 1.5 = 1333ms
```

### Visual Feedback

#### Progress Bar
```typescript
// Drawn above the tile being harvested
Position: (tileX * 16, tileY * 16 - 6)
Size: 16px wide, 4px tall
Colors:
  - Background: 0x333333, alpha 0.8
  - Fill: 0x22c55e (green)
  - Border: 0xffffff, alpha 0.5
Animation: Fill from left to right based on progress
```

#### Harvest Indicator
```typescript
// Highlight around harvestable tile when facing it
if (facingTile.isHarvestable):
  if (hasCorrectTool):
    drawRect(tileX, tileY, TILE_SIZE, TILE_SIZE, 0xfbbf24)  // Yellow
  else:
    drawRect(tileX, tileY, TILE_SIZE, TILE_SIZE, 0xef4444)  // Red
```

#### Wrong Tool Message
```typescript
// When pressing E without correct tool
showWrongToolMessage("Need Axe!", tilePos)
  - Red text (0xef4444)
  - Floats upward and fades out
  - Duration: 1000ms
```

#### Completion Effects
```typescript
// On successful harvest
1. Particle Burst
   - 6 particles in circle pattern
   - Color: 0xfbbf24 (gold/yellow)
   - Radius: 20px from center
   - Duration: 300ms
   - Ease: Quad.easeOut

2. Screen Shake
   - Duration: 100ms
   - Intensity: 0.003
   - Only for local player

3. Floating Text "+1 Wood"
   - Position: Above tile
   - Color: Match resource (brown for wood, gray for stone)
   - Float up 15px and fade out
   - Duration: 800ms

4. Sound Effect
   - Tree: Wood chop sound
   - Rock: Stone hit sound
   - Bush: Rustle sound
```

### Resource Drop System

#### Drop Calculation
```typescript
// Determined by tile definition
interface TileDefinition {
  harvestYield: {
    min: number
    max: number
  }
}

// On harvest completion
dropCount = random(harvestYield.min, harvestYield.max)

// Affected by:
- Tool tier (better tools = chance for +1)
- Player perks/skills (if implemented)
- RNG seed (for multiplayer consistency)
```

#### Drop Types by Resource
```typescript
TREE → WOOD (1-3)
ROCK → STONE (1-3)
BUSH → BERRY (1-2)
PINE_TREE → WOOD (2-3)
COPPER_ORE → COPPER_ORE (1)
IRON_ORE → IRON_ORE (1)
GOLD_ORE → GOLD_ORE (1)
MUSHROOM → COMMON_MUSHROOM (1)
CACTUS → FIBER (1-2)
FLOWER → Seasonal flowers (1)
```

## Current Issues & Polish Needed

### Visual Feedback
- [ ] Progress bar is small and hard to see
- [ ] No visual indication of stamina consumption
- [ ] Particle effect is basic (single color circles)
- [ ] No animation on the resource itself (shake, flash)

### Game Feel
- [ ] No satisfying "thunk" sound on final hit
- [ ] Screen shake is very subtle
- [ ] No anticipation before harvest completes
- [ ] Cancel harvest has no feedback

### Tool System
- [ ] Wrong tool message appears too quickly (spammy)
- [ ] No visual indication of tool tier on icon
- [ ] Durability system not implemented
- [ ] Ore tiers don't affect regular resources

### Balance Issues
- [ ] Basic tools feel too slow (2-3 seconds per tree)
- [ ] No reward for better tools on regular resources
- [ ] Resource respawn not implemented
- [ ] Multiplayer: simultaneous harvesting conflicts

## Polish Requirements

### 1. Enhanced Progress Bar
```typescript
// Larger, more visible bar
Size: 20px wide, 6px tall
Position: -8px offset for centering

// Animated fill with pulse
tween fillWidth from 0 to max
add pulse effect at 25%, 50%, 75%, 100%

// Color changes based on progress
0-50%: Yellow (0xfbbf24)
50-99%: Orange (0xf97316)
100%: Bright green flash (0x22c55e)

// Add completion "ding" animation
bar scales up 1.0 -> 1.2 -> 0 (200ms)
```

### 2. Resource Animation
```typescript
// While being harvested
tween resource sprite:
  - Shake: x ± 2px every 200ms
  - Flash white every hit
  - Scale pulse on each hit: 1.0 -> 1.1 -> 1.0

// On completion
tween resource sprite:
  - Fade out alpha: 1.0 -> 0.0
  - Scale down: 1.0 -> 0.8
  - Rotate slightly
  - Duration: 300ms
  - Then switch to harvested tile
```

### 3. Improved Particle Effects
```typescript
// Resource-specific particles
TREE: {
  count: 8,
  colors: [0x8b4513, 0xa0522d, 0x228b22],  // Brown + green leaves
  size: 2-4px,
  pattern: 'explosion'
}

ROCK: {
  count: 10,
  colors: [0x808080, 0xa9a9a9, 0x696969],  // Gray shades
  size: 1-3px,
  pattern: 'shatter'
}

BUSH: {
  count: 6,
  colors: [0x32cd32, 0xff6347],  // Green + red berries
  size: 2px,
  pattern: 'burst'
}
```

### 4. Audio Enhancement
```typescript
// Layered sound system
onHarvestStart():
  - Play tool swing sound (whoosh)

onHarvestProgress(hitNumber):
  - Play hit sound (pitch varies by hit number)
  - Volume increases with each hit

onHarvestComplete():
  - Play completion sound (satisfying thunk/crack)
  - Play resource collect jingle

// Tool-specific sounds
AXE: Wood chop (thunk, crack)
PICKAXE: Stone hit (clink, crack)
HAND: Soft rustle/grab sound
```

### 5. Stamina Integration
```typescript
// Visual feedback for stamina cost
onStaminaConsumed():
  - Flash stamina bar
  - Show "-2" floating text over stamina bar
  - Particle effect from player to stamina bar

// Block harvest if insufficient stamina
if (!survivalSystem.hasStamina(toolCost)):
  showMessage("Too tired!")
  playSoundEffect('error')
  flashStaminaBar(red)
  return false
```

### 6. Multiplayer Conflict Resolution
```typescript
// First player to start harvesting "locks" the resource
onHarvestStart():
  claim = { playerId, tilePos, timestamp }
  broadcastWorldChange('claim_resource', claim)

// Other players see visual indicator
if (resource.claimedBy != localPlayer):
  drawResourceOutline(blue)  // Someone else harvesting
  blockHarvest = true

// On completion, clear claim
onHarvestComplete():
  broadcastWorldChange('harvest_complete', { tilePos, newTileIndex })
  clearClaim(tilePos)
```

## Testing Requirements

### Automated Tests
- [ ] Harvest all resource types successfully
- [ ] Wrong tool prevents harvesting
- [ ] Stamina consumption correct for each tool
- [ ] Progress resets on cancel (turn away)
- [ ] Drop amounts within expected ranges

### Manual Testing Scenarios
1. **Basic Harvesting**
   - Equip axe → face tree → hold E → bar fills → tree becomes stump → +Wood
   - Try with hand → red outline → message "Need Axe!"
   - Equip pickaxe → face rock → complete harvest → +Stone

2. **Tool Progression**
   - Time basic axe on tree → ~2.0 seconds
   - Time copper axe on tree → ~1.6 seconds (25% faster)
   - Time iron axe on tree → ~1.3 seconds (50% faster)
   - Verify speed difference feels noticeable

3. **Visual Feedback**
   - Watch progress bar → should be clearly visible
   - Watch particles → should burst in all directions
   - Watch screen shake → should be noticeable but not jarring
   - Read floating text → should be clear and readable

4. **Multiplayer**
   - 2 players face same tree
   - Player 1 starts harvesting first → claims it
   - Player 2 sees blue outline → cannot harvest
   - Player 1 completes → both see stump appear

### Performance Benchmarks
- Progress bar updates at 60 FPS
- Particle effects don't lag on lower-end devices
- Multiplayer harvest sync < 100ms latency
- No memory leaks from repeated harvesting

## API Reference

### HarvestSystem
```typescript
class HarvestSystem {
  constructor(scene: Phaser.Scene, player: Player, tileManager: TileManager)

  setCurrentTool(tool: ToolType): void
  setSurvivalSystem(survivalSystem: SurvivalSystemLike): void

  canHarvest(tilePos: GridPosition): boolean
  canHarvestWithCurrentTool(tilePos: GridPosition): { canHarvest: boolean, reason?: string }

  startHarvest(): boolean
  cancelHarvest(): void
  update(delta: number): void

  isHarvesting(): boolean
  getProgress(): number  // 0.0 to 1.0

  // Events
  events.on('harvest', (data: {
    position: GridPosition,
    resourceType: ResourceType,
    newTileIndex: number
  }) => void)
}
```

### ToolRegistry
```typescript
function getToolDefinition(toolType: ToolType): ToolDefinition
function canToolHarvest(toolType: ToolType, resourceType: ResourceType): boolean
function getToolForResource(resourceType: ResourceType): ToolType
```

## Configuration

### Timing Parameters
```typescript
// Base harvest times (can be overridden per tile)
TREE_HARVEST_TIME = 2000      // ms
ROCK_HARVEST_TIME = 3000      // ms
BUSH_HARVEST_TIME = 1000      // ms

// Tool speed multipliers
BASIC_TOOL = 1.0
COPPER_TOOL = 1.25  // 25% faster
IRON_TOOL = 1.5     // 50% faster
GOLD_TOOL = 1.75    // 75% faster
IRIDIUM_TOOL = 2.0  // 100% faster (2x speed)
```

### Stamina Costs
```typescript
HAND_STAMINA = 1
BASIC_TOOL_STAMINA = 2
COPPER_TOOL_STAMINA = 2
IRON_TOOL_STAMINA = 2
GOLD_TOOL_STAMINA = 1   // More efficient
IRIDIUM_TOOL_STAMINA = 1
```

## Success Criteria

### Game Feel
- ✓ Harvesting feels satisfying and impactful
- ✓ Progress is clearly visible
- ✓ Tool upgrades feel rewarding
- ✓ Wrong tool feedback is immediate and clear

### Visual Quality
- ✓ Progress bar easy to see
- ✓ Particles match resource type
- ✓ Animations are smooth and polished
- ✓ Screen effects enhance without overwhelming

### Balance
- ✓ Basic tools viable but slow
- ✓ Upgrades provide meaningful improvement
- ✓ Stamina cost balances harvest speed
- ✓ Drop rates feel fair and consistent

### Multiplayer
- ✓ No harvest conflicts
- ✓ Smooth synchronization
- ✓ Clear visual indicators of claimed resources
