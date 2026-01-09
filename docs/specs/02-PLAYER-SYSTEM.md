# Player System Specification

## Overview
Grid-based player character with smooth tween animations, directional facing, health/combat system, and multiplayer identity management.

## Current Implementation

### Files
- `src/game/entities/Player.ts` - Main player class
- `src/game/systems/InputManager.ts` - Keyboard input handling
- `src/game/scenes/BootScene.ts` - Player sprite generation (procedural)
- `src/game/entities/RemotePlayer.ts` - Networked players

### Architecture

#### Grid-Based Movement
```typescript
// Player exists on discrete grid positions
GridPosition: { x: number, y: number }  // Tile coordinates

// Movement is tile-by-tile with tweened animation
move(direction: Direction): boolean {
  if (isMoving) return false
  if (!isWalkable(targetTile)) return false

  isMoving = true
  tween sprite to target position
  update gridPosition
  return true
}
```

#### Core Properties
```typescript
class Player {
  private gridPosition: GridPosition     // Current tile
  private isMoving: boolean              // Animation in progress
  private facing: Direction              // UP, DOWN, LEFT, RIGHT
  private moveSpeed: number = 150        // px/s (150px/s ÷ 16px/tile = 9.375 tiles/s)

  // Combat
  private health: number = 100
  private maxHealth: number = 100
  private isInvincible: boolean = false
  private isDead: boolean = false

  // Multiplayer
  private playerId: string
  private playerName: string
  private playerColor: number
}
```

### Input System

#### Keyboard Controls
```typescript
// src/game/systems/InputManager.ts
enum Direction {
  UP = 'up',
  DOWN = 'down',
  LEFT = 'left',
  RIGHT = 'right'
}

// Keys mapped:
WASD keys: Movement
Arrow keys: Movement
E key: Interact (harvest, open doors, sleep, shop)
C key: Open hand crafting
TAB key: Open workbench crafting
1-9 keys: Hotbar selection
Mouse wheel: Scroll hotbar
ESC key: Close panels
```

#### Input Handling
```typescript
// In FarmScene.update()
if (player.canMove() && !isHarvesting) {
  const direction = inputManager.getMovementDirection()
  if (direction) {
    player.move(direction)
  }
}
```

### Sprite System

#### Procedural Generation
```typescript
// BootScene.ts - Generated at runtime
Player Sprite: 16x16 pixels, 4 frames
- Frame 0: Facing down
- Frame 1: Facing left
- Frame 2: Facing right
- Frame 3: Facing up

// Color palette for player
skin: 0xf5d0a9
skinShadow: 0xd4a574
hair: 0x4a3525
shirt: 0x3584e4
pants: 0x1c3a5c
shoes: 0x3d2818
```

#### Animation States
```typescript
updateAnimation() {
  switch(facing) {
    case DOWN: sprite.setFrame(0)
    case LEFT: sprite.setFrame(1)
    case RIGHT: sprite.setFrame(2)
    case UP: sprite.setFrame(3)
  }
}

// Walking animation: Currently only static frames
// TODO: Add walking animation with bobbing/leg movement
```

### Combat System

#### Health & Damage
```typescript
takeDamage(amount: number): { newHealth: number, died: boolean } {
  if (isInvincible || isDead) return current state

  health -= amount
  if (health <= 0) {
    isDead = true
    emit('player-died')
  }

  return { newHealth: health, died }
}
```

#### Invincibility Frames
```typescript
setInvincible(duration: number) {
  isInvincible = true

  // Visual flicker effect
  tween sprite alpha 1.0 <-> 0.4
  repeat for duration

  onComplete:
    isInvincible = false
    sprite.alpha = 1.0
}
```

#### Knockback
```typescript
knockback(direction: Direction, distance: number = 1) {
  targetPos = currentPos + (direction * distance)

  if (isWalkable(targetPos)) {
    tween sprite to targetPos (150ms, easeOut)
    gridPosition = targetPos
  }
}
```

#### Death & Respawn
```typescript
// On death
player.isDead = true
emit('player-died', { cause: 'combat' | 'starved' })
show death screen overlay
wait for user input

// On respawn
respawnAt(spawnX, spawnY) {
  gridPosition = spawnPoint
  health = maxHealth
  isDead = false
  isMoving = false
  setInvincible(2000)  // 2s grace period
}
```

### Multiplayer Identity

#### Player State Sync
```typescript
interface NetworkPlayerState {
  id: string              // Unique player ID
  name: string            // Display name
  x: number               // Grid X
  y: number               // Grid Y
  facing: Direction       // Current direction
  health: number
  maxHealth: number
  isMoving: boolean
  color: number           // Player color tint
}

getNetworkState(): NetworkPlayerState {
  // Broadcast to other players
}
```

#### Color System
```typescript
// 4 player colors for multiplayer
PLAYER_COLORS = [
  0x22c55e,  // Green (Player 1)
  0x3b82f6,  // Blue (Player 2)
  0xf59e0b,  // Orange (Player 3)
  0xef4444   // Red (Player 4)
]

// Applied as sprite tint
remotePlayer.sprite.setTint(playerColor)
```

### Camera System

#### Camera Follow
```typescript
// src/game/scenes/FarmScene.ts
setupCamera() {
  cameras.main.setBounds(0, 0, mapWidth, mapHeight)
  cameras.main.startFollow(player.sprite, true, 0.08, 0.08)  // Smooth lerp
  cameras.main.setZoom(3)  // 3x zoom for pixel art
  cameras.main.setRoundPixels(true)  // Prevent sub-pixel blur
}
```

## Current Issues & Polish Needed

### Animation Quality
- [ ] No walking animation (only static facing frames)
- [ ] No idle animation (breathing, blinking)
- [ ] No action animations (swinging tools, planting)
- [ ] Diagonal inputs don't prioritize cleanly

### Movement Feel
- [ ] Movement speed feels slightly slow
- [ ] No acceleration/deceleration (instant start/stop)
- [ ] No dust particles on footsteps
- [ ] No camera shake on landing

### Visual Feedback
- [ ] Blocked movement has no feedback (bump animation)
- [ ] No shadow underneath player
- [ ] Hard to see player against dark backgrounds
- [ ] Invincibility flicker too subtle

### Combat
- [ ] No attack animations
- [ ] Knockback can push into walls (no validation)
- [ ] No blood/damage particles
- [ ] Death animation is instant (no fall animation)

## Polish Requirements

### 1. Walking Animation
**Goal**: 2-frame walk cycle for each direction
```typescript
// BootScene.ts - Generate 8 frames instead of 4
Player frames:
- 0, 1: Down (standing, walking)
- 2, 3: Left (standing, walking)
- 4, 5: Right (standing, walking)
- 6, 7: Up (standing, walking)

// Player.ts - Add animation
if (isMoving) {
  play walking animation for current direction
  animation speed = moveSpeed / TILE_SIZE
} else {
  show standing frame for current direction
}
```

### 2. Enhanced Movement Feel
```typescript
// Improved tweening
scene.tweens.add({
  targets: sprite,
  x: targetX,
  y: targetY,
  duration: duration,
  ease: 'Cubic.easeOut',  // Instead of 'Linear'
  onStart: () => {
    playFootstepSound()
    createDustParticle()
  }
})

// Blocked movement feedback
if (!canMove) {
  // Tiny bump animation
  tween sprite towards target (2px)
  tween back to original (2px)
  duration: 100ms
  shake camera slightly
}
```

### 3. Visual Enhancements
```typescript
// Add shadow sprite
shadow = scene.add.ellipse(x, y, 12, 6, 0x000000, 0.3)
shadow.setDepth(player.depth - 1)

// Update shadow position
shadow.x = player.x
shadow.y = player.y + 6  // Offset below feet

// Outline for visibility
player.sprite.setStroke('#ffffff', 1)  // or postFX
```

### 4. Action Animations
```typescript
// Tool swing animation
onToolUse(direction) {
  originalPos = sprite.position

  // Small lunge forward
  targetPos = originalPos + (direction * 4px)

  tween sprite to targetPos (80ms)
  tween back to originalPos (120ms)
  rotate sprite slightly during swing
}

// Planting animation
onPlant() {
  tween sprite.scale: 1.0 -> 0.9 -> 1.0
  duration: 300ms
  ease: 'Back.easeOut'
}
```

### 5. Improved Combat Feel
```typescript
// Damage flash
takeDamage(amount) {
  // Screen flash
  camera.flash(100, 255, 0, 0, 0.3)

  // Sprite flash white
  sprite.setTint(0xffffff)
  setTimeout(() => sprite.clearTint(), 100)

  // Particles
  createBloodParticles(position, amount)

  // Screen shake
  camera.shake(200, 0.005)
}

// Death animation
onDeath() {
  // Spin and fade
  tween sprite rotation: 0 -> 360deg
  tween sprite alpha: 1.0 -> 0.0
  tween sprite scale: 1.0 -> 0.0
  duration: 800ms
  ease: 'Cubic.easeIn'
}
```

## Testing Requirements

### Automated Tests
- [ ] Movement in all 4 directions
- [ ] Collision detection (walls, water, objects)
- [ ] Camera follows within bounds
- [ ] Grid position syncs with sprite position
- [ ] Facing direction updates correctly

### Manual Testing Scenarios
1. **Movement Test**
   - Hold each direction key → smooth continuous movement
   - Rapid direction changes → responsive
   - Walk into wall → stops smoothly, no glitching
   - Diagonal input (W+D) → moves in prioritized direction

2. **Combat Test**
   - Take damage → flash, knockback, invincibility
   - Take damage while invincible → no effect
   - Die → death screen appears, player respawns
   - Respawn → 2s invincibility, correct position

3. **Multiplayer Test**
   - 2+ players → each has unique color
   - Move around → position syncs between clients
   - Player leaves → sprite disappears correctly

### Performance Benchmarks
- Movement input latency: < 16ms
- Smooth 60 FPS during all animations
- No visual stuttering when multiple players move
- Camera lerp feels smooth, not laggy

## API Reference

### Player Class
```typescript
class Player {
  // Movement
  move(direction: Direction): boolean
  canMove(): boolean
  getFacing(): Direction
  setFacing(direction: Direction): void
  getFacingTile(): GridPosition
  getGridPosition(): GridPosition

  // Combat
  takeDamage(amount: number): { newHealth: number, died: boolean }
  setInvincible(duration: number): void
  knockback(direction: Direction, distance: number): void
  respawnAt(x: number, y: number): void
  getHealth(): number
  isPlayerDead(): boolean

  // Multiplayer
  setPlayerId(id: string): void
  setPlayerName(name: string): void
  setPlayerColor(color: number): void
  getNetworkState(): NetworkPlayerState

  // Rendering
  getSprite(): Phaser.GameObjects.Sprite
}
```

### InputManager Class
```typescript
class InputManager {
  getMovementDirection(): Direction | null
  isInteractHeld(): boolean
  isInteractPressed(): boolean  // Single press
}
```

## Configuration

### Movement Parameters
```typescript
// Player.ts
MOVE_SPEED = 150  // px/s (recommend testing 180-200)
TILE_SIZE = 16
TWEEN_EASE = 'Linear'  // Consider: 'Cubic.easeOut'

// Camera
CAMERA_LERP = 0.08  // Lower = slower, smoother
CAMERA_ZOOM = 3.0
CAMERA_ROUND_PIXELS = true
```

### Combat Parameters
```typescript
STARTING_HEALTH = 100
MAX_HEALTH = 100
INVINCIBILITY_DURATION = 2000  // ms after respawn
KNOCKBACK_DISTANCE = 1  // tiles
KNOCKBACK_DURATION = 150  // ms
```

## Success Criteria

### Movement Feel
- ✓ Responsive to input (< 16ms latency)
- ✓ Smooth animations (no jitter)
- ✓ Clear visual feedback for blocked movement
- ✓ Walking animation looks natural

### Visual Quality
- ✓ Player sprite clear and readable
- ✓ Facing direction obvious
- ✓ Shadow improves depth perception
- ✓ Visible against all backgrounds

### Combat
- ✓ Damage feels impactful (shake, flash, particles)
- ✓ Invincibility clearly indicated
- ✓ Death feels dramatic
- ✓ Respawn feels safe (invincibility period)

### Multiplayer
- ✓ Players easily distinguishable (colors)
- ✓ Movement syncs smoothly
- ✓ No desync or position jumping
