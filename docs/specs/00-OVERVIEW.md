# Game Feature Specifications - Overview

## Document Purpose

This directory contains detailed technical specifications for all major features in this 2D pixel art farming/survival game. Each specification document serves as:

1. **Implementation Reference** - Technical details of current implementation
2. **Issue Tracker** - Known bugs and areas needing polish
3. **Enhancement Guide** - Detailed requirements for improvements
4. **Testing Checklist** - Manual and automated testing scenarios

## Quick Reference

### Core Systems
| Spec | File | Description |
|------|------|-------------|
| 01 | [World Generation](./01-WORLD-GENERATION.md) | Procedural terrain, biomes, resource placement |
| 02 | [Player System](./02-PLAYER-SYSTEM.md) | Movement, controls, animations, combat |
| 03 | [Harvest System](./03-HARVEST-SYSTEM.md) | Resource collection, tools, progress bars |
| 04 | [Farming System](./04-FARMING-SYSTEM.md) | Tilling, planting, watering, crop growth |
| 05 | [Inventory & Crafting](./05-INVENTORY-CRAFTING.md) | Item management, recipes, crafting UI |
| 06 | [Multiplayer](./06-MULTIPLAYER-SYSTEM.md) | Real-time co-op, synchronization, networking |
| 07 | [Time & Economy](./07-TIME-SEASONS-ECONOMY.md) | Day/night, seasons, gold, shop, shipping |
| 08 | [Visual & Audio](./08-VISUAL-AUDIO-POLISH.md) | Effects, particles, sounds, animations |

## Technology Stack

### Game Engine
- **Phaser 3** (v3.80+) - 2D game framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tooling

### Multiplayer
- **Supabase Realtime** - WebSocket-based synchronization
- **Presence API** - Player join/leave tracking
- **Broadcast API** - Real-time messaging

### Generation
- **simplex-noise** - Procedural world generation
- **Web Audio API** - Procedural sound generation
- **Phaser Graphics** - Runtime texture generation

## Game Architecture

```
┌─────────────────────────────────────────────────┐
│                   UIScene                        │
│  (HUD, Hotbar, Panels - Always Visible)         │
└─────────────────────────────────────────────────┘
                      ↑
                      │ Events
                      ↓
┌─────────────────────────────────────────────────┐
│                  FarmScene                       │
│  ┌──────────────────────────────────────────┐   │
│  │  World (TileManager)                     │   │
│  │   - Ground Layer (terrain)               │   │
│  │   - Object Layer (resources, buildings)  │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │  Player                                  │   │
│  │   - Grid-based movement                  │   │
│  │   - Facing direction                     │   │
│  │   - Health/combat                        │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │  Systems                                 │   │
│  │   - HarvestSystem                        │   │
│  │   - FarmingSystem                        │   │
│  │   - InventorySystem                      │   │
│  │   - CraftingSystem                       │   │
│  │   - EconomySystem                        │   │
│  │   - TimeManager                          │   │
│  │   - AudioManager                         │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │  Multiplayer (if enabled)                │   │
│  │   - MultiplayerManager                   │   │
│  │   - RemotePlayerManager                  │   │
│  │   - WorldSyncManager                     │   │
│  └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
                      ↑
                      │ Loads
                      │
┌─────────────────────────────────────────────────┐
│                 BootScene                        │
│  - Generate all textures (tiles, sprites)       │
│  - Generate all audio (sound effects)           │
│  - Load configuration                            │
└─────────────────────────────────────────────────┘
```

## Data Registries

All game content is defined in data registry files:

```typescript
// Items & Resources
ItemRegistry.ts       // 224 items (tools, resources, crops, etc.)
CropRegistry.ts       // 15 crop types with growth data
ToolRegistry.ts       // Tool tiers and effectiveness
CraftingRegistry.ts   // 20+ recipes

// World & Environment
TileRegistry.ts       // Tile types, walkability, properties
BiomeRegistry.ts      // 8 biomes with resource distributions
SeasonRegistry.ts     // 4 seasons with crop restrictions

// Time & Economy
TimeManager config    // Day length, time scale
EconomySystem config  // Shop prices, sell values
```

## Development Workflow

### For Each Feature Enhancement:

1. **Read the Spec** - Understand current implementation
2. **Review Issues** - Check "Current Issues & Polish Needed" section
3. **Study Requirements** - Read "Polish Requirements" section
4. **Implement Changes** - Follow architectural patterns
5. **Test Thoroughly** - Use "Testing Requirements" section
6. **Verify Success** - Check against "Success Criteria"

### Running the Game

```bash
# Development server
npm run dev          # http://localhost:5173

# Build for production
npm run build        # Output to dist/

# Preview production build
npm run preview
```

### URL Parameters

```
?seed=custom_seed    # Generate specific world
?room=abc123         # Join multiplayer room
?debug=true          # Enable debug overlays
```

## Key Metrics & Targets

### Performance
- **60 FPS** - Maintained during normal gameplay
- **< 500ms** - World generation time (128x128 map)
- **< 100ms** - Multiplayer sync latency
- **< 50ms** - Input latency

### Balance
- **20-30 min** - Early game progression to first harvest
- **2-4 hours** - Mid-game unlocking all basic features
- **10+ hours** - Long-term goals and optimization

### Technical
- **< 50MB** - Total memory usage
- **< 5MB** - Build size (gzipped)
- **128x128** - Map size (2048x2048 pixels)
- **4 players** - Maximum multiplayer capacity

## Common Patterns

### Event-Driven Communication
```typescript
// Systems emit events
harvestSystem.events.on('harvest', (data) => {
  // Other systems react
  inventory.addItem(data.resourceType, 1)
  multiplayerManager.broadcastWorldChange(...)
})
```

### Scene Communication
```typescript
// FarmScene → UIScene
this.events.emit('gold-changed', newGold)

// UIScene listens
farmScene.events.on('gold-changed', (gold) => {
  updateGoldDisplay(gold)
})
```

### Multiplayer Sync
```typescript
// Local action
tileManager.setObjectTile(x, y, newTileIndex)

// Broadcast to others
multiplayerManager.broadcastWorldChange({
  changeType: 'harvest',
  position: { x, y },
  data: { newTileIndex }
})

// Others apply change
channel.on('broadcast', { event: 'world_change' }, ({ payload }) => {
  tileManager.setObjectTile(
    payload.position.x,
    payload.position.y,
    payload.data.newTileIndex
  )
})
```

## Priority Areas for Polish

Based on the specifications, these areas need the most attention:

### High Priority (Critical for player experience)
1. **Visual Feedback** - Harvest effects, animations, particles
2. **Movement Feel** - Walking animation, responsiveness
3. **UI Clarity** - Hotbar selection, progress bars, tooltips
4. **Farming Feedback** - Growth animations, watered soil indication

### Medium Priority (Quality of life)
5. **Shop Improvements** - Better organization, bulk buying
6. **Inventory Management** - Drag/drop, sorting, quick-stack
7. **Audio Polish** - Better sound effects, volume control
8. **Time Balance** - Adjustable speed, better pacing

### Low Priority (Nice to have)
9. **Advanced Features** - Recipe unlocking, skill trees
10. **Seasonal Events** - Festivals, special days
11. **Extended Content** - More crops, buildings, tools
12. **Optimization** - Particle pooling, texture atlases

## Multiplayer Considerations

Every feature must consider multiplayer:

- **Synchronization** - How does this sync between players?
- **Conflict Resolution** - What if two players do this simultaneously?
- **Latency** - How does this feel with 100-200ms lag?
- **Consistency** - Will all players see the same thing?

Example from specs:
```typescript
// ❌ Bad: No sync
onHarvest() {
  tileManager.setObjectTile(x, y, TREE_STUMP)
}

// ✅ Good: With sync
onHarvest() {
  tileManager.setObjectTile(x, y, TREE_STUMP)
  multiplayerManager.broadcastWorldChange({...})
}
```

## Testing Strategy

Each spec includes testing requirements. General approach:

1. **Unit Tests** - Core logic (inventory, farming calculations)
2. **Integration Tests** - System interactions (harvest → inventory)
3. **Manual Tests** - Game feel, visual quality
4. **Multiplayer Tests** - Sync, conflict resolution
5. **Performance Tests** - FPS, memory, load times

## Contributing to Specs

When updating these specifications:

1. **Be Specific** - Include code examples, exact values
2. **Show Current State** - Document what exists now
3. **Identify Issues** - List bugs and missing features
4. **Propose Solutions** - Detailed requirements for fixes
5. **Include Testing** - How to verify it works
6. **Set Criteria** - Clear success metrics

## Quick Start Guide

### For New Developers

1. Read [02-PLAYER-SYSTEM.md](./02-PLAYER-SYSTEM.md) to understand core mechanics
2. Read [01-WORLD-GENERATION.md](./01-WORLD-GENERATION.md) to understand the world
3. Pick a feature from one spec and work on polish tasks
4. Test using the testing scenarios in each spec
5. Submit changes following the architectural patterns

### For Bug Fixes

1. Find relevant spec document
2. Check "Current Issues & Polish Needed" section
3. Implement fix following "Polish Requirements"
4. Test using "Testing Requirements" section
5. Verify against "Success Criteria"

### For New Features

1. Create new spec document or update existing
2. Follow format: Overview → Implementation → Issues → Requirements → Testing → Success
3. Include code examples and architectural diagrams
4. Get review before implementing

## Document Maintenance

These specs should be updated when:

- New features are added
- Bugs are discovered
- Architecture changes
- Balance adjustments are made
- Polish is completed

Keep specs synchronized with actual code.

## Additional Resources

- **Code Documentation** - JSDoc comments in source files
- **Architecture Diagrams** - Mermaid diagrams in spec files
- **API References** - At end of each spec document
- **Configuration Files** - `src/game/config.ts` for all constants

## Questions or Issues?

If a spec is unclear or missing information:

1. Check the source code files referenced
2. Look at related spec documents
3. Run the game and observe behavior
4. Add clarifying questions to spec as TODOs
5. Update spec once answered

---

## Spec File Index

1. [World Generation](./01-WORLD-GENERATION.md) - 128x128 procedural worlds, 8 biomes
2. [Player System](./02-PLAYER-SYSTEM.md) - Grid movement, 4-direction animation
3. [Harvest System](./03-HARVEST-SYSTEM.md) - Hold-to-harvest, 5 tool tiers
4. [Farming System](./04-FARMING-SYSTEM.md) - 15 crops, 4 growth stages, quality system
5. [Inventory & Crafting](./05-INVENTORY-CRAFTING.md) - 36 slots, 20+ recipes
6. [Multiplayer](./06-MULTIPLAYER-SYSTEM.md) - 4 players, real-time sync via Supabase
7. [Time & Economy](./07-TIME-SEASONS-ECONOMY.md) - Day/night, 4 seasons, shop system
8. [Visual & Audio](./08-VISUAL-AUDIO-POLISH.md) - Particles, effects, procedural audio

**Total Lines**: ~6,000 lines of detailed specifications
**Coverage**: All major game systems and features
**Purpose**: Implementation guide, issue tracker, testing reference

---

*Last Updated: 2026-01-09*
*Game Version: v0.1.0*
*Spec Version: 1.0*
