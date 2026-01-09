# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start Vite dev server (http://localhost:3000)
npm run build    # TypeScript check + Vite production build
npm run preview  # Preview production build
```

## Coding

Always uses `mcp__playwright__browser_navigate`, `mcp__playwright__browser_take_screenshot`, `mcp__playwright__browser_close`, `Bash(npm install)`, `Bash(npx tsc:*)`, `WebFetch(domain:kenney.nl)`.

## Architecture

This is a 2D pixel art survival game built with **Phaser 3** and **TypeScript**, bundled with Vite.

### Scene Flow

The game uses Phaser's scene system with three scenes that load sequentially:

1. **BootScene** (`scenes/BootScene.ts`) - Generates all game textures programmatically using Phaser Graphics API (no external assets). Creates tileset, player sprites, and UI element textures.

2. **GameScene** (`scenes/GameScene.ts`) - Main gameplay scene. Handles world rendering, player control, harvesting mechanics, camera, and ambient particle effects. Launches UIScene as an overlay.

3. **UIScene** (`scenes/UIScene.ts`) - HUD overlay running parallel to GameScene. Manages health/stamina bars, hotbar, minimap, time/day system. Listens to GameScene events.

### Core Systems

- **MapGenerator** (`world/MapGenerator.ts`) - Procedural world generation using simplex noise. Generates terrain based on elevation/moisture and places resources. Supports seeded generation via URL parameter `?seed=`.

- **TileManager** (`world/TileManager.ts`) - Manages ground and object tile layers. Handles tile state for harvestable resources.

- **Player** (`entities/Player.ts`) - Grid-based movement with tween animations. Tracks facing direction for harvesting.

- **HarvestSystem** (`systems/HarvestSystem.ts`) - Hold-to-harvest mechanic with progress bar and particle effects. Emits events on harvest completion.

- **InputManager** (`systems/InputManager.ts`) - Handles WASD/Arrow keys for movement, E key for interaction.

### Data

- **TileRegistry** (`data/TileRegistry.ts`) - Defines tile types, walkability, harvestability, and resource mappings. Tile indices map to positions in the generated spritesheet.

### Configuration

Game constants are in `config.ts`: tile size (16px), map dimensions (64x64), viewport size (800x600).

### Key Patterns

- All textures are generated at runtime in BootScene using `graphics.generateTexture()`
- Scene communication uses Phaser's event emitter (`this.events.emit/on`)
- UI elements use `setScrollFactor(0)` to stay fixed on screen
- Camera follows player with smooth lerping and 2.5x zoom
