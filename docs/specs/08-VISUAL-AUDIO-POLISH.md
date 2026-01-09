# Visual Effects, Audio & Polish Specification

## Overview
Comprehensive visual effects system, procedural audio generation, particle effects, screen effects, animations, and overall game feel polish.

---

## PART 1: VISUAL EFFECTS SYSTEM

### Current Implementation

#### Files
- `src/game/scenes/FarmScene.ts` - Particle systems, screen shake
- `src/game/scenes/BootScene.ts` - Texture generation (all assets procedural)
- `src/game/systems/HarvestSystem.ts` - Harvest particles
- `src/game/systems/FarmingSystem.ts` - Farming particles

### Particle Systems

#### Ambient Particles
```typescript
// Floating particles for atmosphere
createAmbientParticles(scene) {
  // Dust motes in sunlight
  dustParticles = scene.add.particles(0, 0, 'particle', {
    x: { min: 0, max: mapWidth },
    y: { min: -20, max: mapHeight },
    speedX: { min: -10, max: 10 },
    speedY: { min: 10, max: 30 },
    scale: { start: 0.1, end: 0.05 },
    alpha: { start: 0.3, end: 0 },
    tint: 0xffffff,
    lifespan: 4000,
    frequency: 500,  // Every 500ms
    quantity: 1
  })

  // Seasonal particles (leaves, snow, petals)
  updateSeasonalParticles(season) {
    switch(season):
      case SPRING:
        createPetalParticles()  // Pink/white petals
      case FALL:
        createLeafParticles()   // Orange/brown leaves
      case WINTER:
        createSnowParticles()   // White snowflakes
  }
}

// Petal particles (Spring)
createPetalParticles() {
  petalEmitter = scene.add.particles(0, 0, 'petal', {
    x: { min: 0, max: mapWidth },
    y: -20,
    speedX: { min: -20, max: 20 },
    speedY: { min: 30, max: 60 },
    gravityY: 15,
    rotation: { min: 0, max: 360 },
    angularVelocity: { min: -60, max: 60 },
    scale: { start: 0.3, end: 0.1 },
    alpha: { start: 0.8, end: 0 },
    tint: [0xffb3d9, 0xffffff, 0xffc0cb],
    lifespan: 8000,
    frequency: 2000,
    quantity: 2
  })
}

// Leaf particles (Fall)
createLeafParticles() {
  leafEmitter = scene.add.particles(0, 0, 'leaf', {
    x: { min: 0, max: mapWidth },
    y: -20,
    speedX: { min: -30, max: 30 },
    speedY: { min: 20, max: 50 },
    gravityY: 20,
    rotation: { min: 0, max: 360 },
    angularVelocity: { min: -90, max: 90 },
    scale: { min: 0.2, max: 0.4 },
    alpha: { start: 0.9, end: 0 },
    tint: [0xff8c00, 0xffa500, 0xff6347, 0x8b4513],
    lifespan: 6000,
    frequency: 1500,
    quantity: 3
  })
}

// Snow particles (Winter)
createSnowParticles() {
  snowEmitter = scene.add.particles(0, 0, 'snow', {
    x: { min: 0, max: mapWidth },
    y: -20,
    speedX: { min: -15, max: 15 },
    speedY: { min: 10, max: 30 },
    gravityY: 5,
    scale: { min: 0.1, max: 0.3 },
    alpha: { start: 0.8, end: 0.3 },
    tint: 0xffffff,
    lifespan: 10000,
    frequency: 300,
    quantity: 2
  })
}
```

#### Action Particles

##### Harvest Burst
```typescript
createHarvestBurst(position, resourceType) {
  colors = {
    TREE: [0x8b4513, 0xa0522d, 0x228b22],  // Brown + green
    ROCK: [0x808080, 0xa9a9a9, 0x696969],  // Gray shades
    BUSH: [0x32cd32, 0xff6347],            // Green + red berries
    CROP: varies by crop type
  }

  emitter = scene.add.particles(position.x, position.y, 'particle', {
    speed: { min: 40, max: 80 },
    angle: { min: 0, max: 360 },
    scale: { start: 0.4, end: 0 },
    alpha: { start: 1, end: 0 },
    tint: colors[resourceType],
    lifespan: 400,
    quantity: 8,
    blendMode: 'ADD'
  })

  // One-shot burst
  emitter.explode()
}
```

##### Water Splash
```typescript
createWaterSplash(position) {
  // Water droplets
  emitter = scene.add.particles(position.x, position.y, 'water', {
    speed: { min: 30, max: 60 },
    angle: { min: -110, max: -70 },  // Upward arc
    gravityY: 200,
    scale: { start: 0.3, end: 0.1 },
    alpha: { start: 0.8, end: 0 },
    tint: [0x4a9cb8, 0x7ac4dc],
    lifespan: 800,
    quantity: 6
  })

  emitter.explode()

  // Splash ring
  ring = scene.add.circle(position.x, position.y, 2, 0x4a9cb8, 0.6)
  ring.setDepth(20)

  scene.tweens.add({
    targets: ring,
    radius: 12,
    alpha: 0,
    duration: 300,
    ease: 'Cubic.easeOut',
    onComplete: () => ring.destroy()
  })
}
```

##### Tilling Dust
```typescript
createTillingDust(position) {
  // Dirt particles
  emitter = scene.add.particles(position.x, position.y, 'dust', {
    speed: { min: 20, max: 40 },
    angle: { min: 0, max: 360 },
    gravityY: 50,
    scale: { start: 0.3, end: 0 },
    alpha: { start: 0.6, end: 0 },
    tint: [0x6b4d35, 0x8c6845],
    lifespan: 600,
    quantity: 8
  })

  emitter.explode()
}
```

##### Planting Sparkles
```typescript
createPlantingSparkles(position) {
  // Magic growth sparkles
  emitter = scene.add.particles(position.x, position.y, 'sparkle', {
    speed: { min: 10, max: 30 },
    angle: { min: -100, max: -80 },  // Upward
    gravityY: -30,  // Negative = float up
    scale: { start: 0.4, end: 0 },
    alpha: { start: 1, end: 0 },
    tint: [0x22c55e, 0x7ab35f, 0xfbbf24],
    lifespan: 800,
    quantity: 10
  })

  emitter.explode()
}
```

### Screen Effects

#### Camera Shake
```typescript
shakeCamera(intensity: number = 0.003, duration: number = 100) {
  camera.shake(duration, intensity)
}

// Usage examples:
onHarvestComplete(): shakeCamera(0.003, 100)    // Subtle
onTreeFell(): shakeCamera(0.006, 150)           // Medium
onPlayerDamaged(): shakeCamera(0.01, 200)       // Strong
onExplosion(): shakeCamera(0.02, 400)           // Intense
```

#### Camera Flash
```typescript
flashCamera(color: number[], alpha: number = 0.5, duration: number = 100) {
  camera.flash(duration, color[0], color[1], color[2], alpha)
}

// Usage examples:
onDamageTaken(): flashCamera([255, 0, 0], 0.3, 100)     // Red flash
onHeal(): flashCamera([0, 255, 0], 0.2, 150)            // Green flash
onLevelUp(): flashCamera([255, 215, 0], 0.4, 200)       // Gold flash
onCraftComplete(): flashCamera([255, 215, 0], 0.2, 100) // Subtle gold
```

#### Camera Fade
```typescript
fadeToBlack(duration: number = 1000): Promise<void> {
  return new Promise((resolve) => {
    camera.fade(duration, 0, 0, 0)
    camera.once('camerafadeoutcomplete', resolve)
  })
}

fadeFromBlack(duration: number = 1000): Promise<void> {
  return new Promise((resolve) => {
    camera.fadeIn(duration)
    camera.once('camerafadeincomplete', resolve)
  })
}

// Usage: Sleep transition
async sleep() {
  await fadeToBlack(1000)
  advanceToNextDay()
  await fadeFromBlack(1000)
}
```

### Procedural Texture Generation

#### Tile Textures (BootScene.ts)
```typescript
// All textures generated at runtime
generateGroundTiles() {
  // Grass tile with variations
  for (variant = 0; variant < 3; variant++):
    graphics = scene.make.graphics()

    // Base grass color
    baseColor = 0x5a8f4a
    graphics.fillStyle(baseColor)
    graphics.fillRect(0, 0, 16, 16)

    // Add grass blade details
    for (i = 0; i < 20; i++):
      x = random(0, 16)
      y = random(0, 16)
      graphics.fillStyle(0x7ab35f)  // Lighter green
      graphics.fillRect(x, y, 1, 2)

    // Add occasional flowers
    if (random() < 0.2):
      x = random(2, 14)
      y = random(2, 14)
      drawFlower(graphics, x, y)

    graphics.generateTexture(`grass_${variant}`, 16, 16)
}

// Water tile with animation frames
generateWaterTiles() {
  for (frame = 0; frame < 4; frame++):
    graphics = scene.make.graphics()

    // Water gradient
    gradient = graphics.createLinearGradient(0, 0, 0, 16)
    gradient.addColorStop(0, '#2d6a8a')
    gradient.addColorStop(1, '#1a4a6e')
    graphics.fillStyle(gradient)
    graphics.fillRect(0, 0, 16, 16)

    // Animated wave highlights
    waveOffset = (frame / 4) * 16
    for (i = 0; i < 3; i++):
      y = (i * 5 + waveOffset) % 16
      graphics.fillStyle(0x4a9cb8, 0.3)
      graphics.fillRect(0, y, 16, 1)

    graphics.generateTexture(`water_${frame}`, 16, 16)
}

// Animated water
animateWater() {
  setInterval(() => {
    currentFrame = (currentFrame + 1) % 4
    // Update all water tiles to new frame
    waterTiles.forEach(tile => {
      tile.setTexture(`water_${currentFrame}`)
    })
  }, 300)  // Change frame every 300ms
}
```

#### Item Icon Generation
```typescript
// Procedurally draw all item icons
generateItemIcons() {
  // Tools
  drawAxeIcon() {
    graphics.fillStyle(0x8b4513)  // Brown handle
    graphics.fillRect(2, 8, 3, 10)

    graphics.fillStyle(0x808080)  // Gray blade
    graphics.fillTriangle(5, 4, 11, 4, 8, 10)

    graphics.generateTexture('icon_axe', 16, 16)
  }

  // Resources
  drawWoodIcon() {
    graphics.fillStyle(0x8b4513)  // Brown
    graphics.fillRect(3, 4, 10, 8)

    // Wood grain lines
    graphics.lineStyle(1, 0x6b4d35)
    for (i = 0; i < 3; i++):
      graphics.moveTo(4, 5 + i*2)
      graphics.lineTo(12, 5 + i*2)
    graphics.strokePath()

    graphics.generateTexture('icon_wood', 16, 16)
  }

  // Crops
  drawCropIcon(cropType, color) {
    // Generic crop icon with color variation
    graphics.fillStyle(color)
    graphics.fillCircle(8, 6, 4)  // Crop body

    graphics.fillStyle(0x228b22)  // Green stem
    graphics.fillRect(7, 8, 2, 4)

    graphics.generateTexture(`icon_${cropType}`, 16, 16)
  }
}
```

### Floating Text System
```typescript
createFloatingText(text: string, position: Vector, options: {
  color?: number
  fontSize?: string
  duration?: number
  offsetY?: number
  fadeOut?: boolean
}) {
  textObj = scene.add.text(
    position.x,
    position.y,
    text,
    {
      fontFamily: 'monospace',
      fontSize: options.fontSize || '12px',
      color: numberToColor(options.color || 0xffffff),
      stroke: '#000000',
      strokeThickness: 2
    }
  )
  textObj.setOrigin(0.5)
  textObj.setDepth(200)

  // Float up animation
  scene.tweens.add({
    targets: textObj,
    y: position.y - (options.offsetY || 30),
    alpha: options.fadeOut ? 0 : 1,
    duration: options.duration || 1000,
    ease: 'Cubic.easeOut',
    onComplete: () => textObj.destroy()
  })
}

// Usage examples:
onResourceCollected(amount, type):
  createFloatingText(`+${amount} ${type}`, position, {
    color: resourceColors[type],
    fontSize: '10px',
    offsetY: 20
  })

onGoldChanged(amount):
  createFloatingText(`${amount > 0 ? '+' : ''}${amount}g`, position, {
    color: 0xffd700,
    fontSize: '14px',
    offsetY: 25,
    fadeOut: true
  })

onLevelUp():
  createFloatingText('LEVEL UP!', playerPosition, {
    color: 0xffd700,
    fontSize: '16px',
    offsetY: 40,
    duration: 1500
  })
```

---

## PART 2: AUDIO SYSTEM

### Current Implementation

#### Files
- `src/game/systems/AudioManager.ts` - Sound effect management
- `src/game/scenes/BootScene.ts` - Procedural audio generation

### Procedural Audio Generation
```typescript
// Generate all sounds at runtime using Web Audio API
class AudioManager {
  private context: AudioContext
  private sounds: Map<string, AudioBuffer> = new Map()

  generateSounds() {
    // Tool sounds
    generateToolSwing()    // Whoosh
    generateAxeChop()      // Thunk
    generatePickaxeHit()   // Clink
    generateHoeUse()       // Soft thud
    generateWaterPour()    // Splash

    // UI sounds
    generateClickSound()
    generateErrorSound()
    generateSuccessSound()

    // Collection sounds
    generateItemPickup()
    generateCoinSound()
    generateCraftComplete()

    // Nature sounds
    generateFootstep()
    generateRustle()
  }

  // Example: Generate tool swing sound
  generateToolSwing() {
    buffer = createAudioBuffer(context, 0.2)  // 200ms
    data = buffer.getChannelData(0)

    for (i = 0; i < data.length; i++):
      // Swoosh sound using noise and frequency sweep
      t = i / data.length
      frequency = lerp(800, 200, t)  // High to low
      noise = (random() - 0.5) * 2
      envelope = Math.sin(t * Math.PI)  // Attack and decay

      data[i] = noise * envelope * 0.3

    this.sounds.set('tool_swing', buffer)
  }

  // Example: Generate coin/gold sound
  generateCoinSound() {
    buffer = createAudioBuffer(context, 0.3)
    data = buffer.getChannelData(0)

    // Metallic ping with decay
    for (i = 0; i < data.length; i++):
      t = i / data.length
      frequency = 1200  // High frequency for metallic sound
      oscillation = Math.sin(2 * Math.PI * frequency * t)
      envelope = Math.exp(-t * 10)  // Fast decay

      data[i] = oscillation * envelope * 0.4

    this.sounds.set('coin', buffer)
  }

  // Play sound with variations
  playSound(soundKey: string, options: {
    volume?: number
    pitch?: number
    pan?: number
  } = {}) {
    if (!sounds.has(soundKey)) return

    source = context.createBufferSource()
    source.buffer = sounds.get(soundKey)

    // Volume control
    gainNode = context.createGain()
    gainNode.gain.value = options.volume || 0.5

    // Pitch variation (playback rate)
    source.playbackRate.value = options.pitch || 1.0

    // Panning
    if (options.pan):
      panNode = context.createStereoPanner()
      panNode.pan.value = options.pan
      source.connect(panNode).connect(gainNode)
    else:
      source.connect(gainNode)

    gainNode.connect(context.destination)
    source.start()
  }
}
```

### Sound Effects Mapping
```typescript
// Map game events to sounds
soundEffects = {
  // Movement
  'footstep': { sound: 'footstep', volume: 0.2, pitch: [0.9, 1.1] },

  // Tools
  'tool_swing': { sound: 'tool_swing', volume: 0.4 },
  'axe_chop': { sound: 'axe_chop', volume: 0.5, pitch: [0.95, 1.05] },
  'pickaxe_hit': { sound: 'pickaxe_hit', volume: 0.5 },
  'hoe_till': { sound: 'hoe_till', volume: 0.4 },
  'watering_can': { sound: 'water_pour', volume: 0.3 },

  // Resources
  'tree_fall': { sound: 'tree_fall', volume: 0.6 },
  'rock_break': { sound: 'rock_break', volume: 0.5 },
  'bush_rustle': { sound: 'rustle', volume: 0.3 },

  // Items
  'item_pickup': { sound: 'item_pickup', volume: 0.4, pitch: [1.0, 1.2] },
  'item_drop': { sound: 'item_drop', volume: 0.3 },

  // UI
  'ui_click': { sound: 'click', volume: 0.3 },
  'ui_open': { sound: 'panel_open', volume: 0.4 },
  'ui_close': { sound: 'panel_close', volume: 0.4 },
  'error': { sound: 'error', volume: 0.5 },
  'success': { sound: 'success', volume: 0.4 },

  // Economy
  'coin': { sound: 'coin', volume: 0.5, pitch: [0.9, 1.1] },
  'purchase': { sound: 'purchase', volume: 0.5 },
  'sell': { sound: 'coin', volume: 0.4, pitch: 1.2 },

  // Farming
  'plant': { sound: 'plant', volume: 0.3 },
  'harvest': { sound: 'harvest', volume: 0.4 },
  'crop_grow': { sound: 'magic_sparkle', volume: 0.3 },

  // Crafting
  'craft_start': { sound: 'ui_click', volume: 0.4 },
  'craft_complete': { sound: 'success', volume: 0.5, pitch: 1.2 },

  // Combat
  'damage_taken': { sound: 'hurt', volume: 0.5 },
  'heal': { sound: 'heal', volume: 0.4 },
  'death': { sound: 'death', volume: 0.6 },
}

// Integration
onHarvest() {
  audioManager.playSound('axe_chop')
  // Random pitch variation for variety
  audioManager.playSound('tree_fall', {
    pitch: randomFloat(0.95, 1.05)
  })
}
```

---

## PART 3: ANIMATION POLISH

### Tweening & Easing
```typescript
// Smooth item collection animation
animateItemCollection(item, fromPos, toPos) {
  itemSprite = createItemSprite(item, fromPos)

  // Arc trajectory
  midPoint = {
    x: (fromPos.x + toPos.x) / 2,
    y: Math.min(fromPos.y, toPos.y) - 30  // Arc peak
  }

  // Bezier curve path
  path = new Phaser.Curves.QuadraticBezier(fromPos, midPoint, toPos)

  scene.tweens.add({
    targets: { t: 0 },
    t: 1,
    duration: 600,
    ease: 'Cubic.easeInOut',
    onUpdate: (tween) => {
      point = path.getPoint(tween.getValue())
      itemSprite.setPosition(point.x, point.y)
    },
    onComplete: () => {
      // Pop effect on arrival
      itemSprite.setScale(1.5)
      scene.tweens.add({
        targets: itemSprite,
        scale: 0,
        alpha: 0,
        duration: 150,
        ease: 'Back.easeIn',
        onComplete: () => itemSprite.destroy()
      })

      // Add to inventory
      inventory.addItem(item.type, item.count)
    }
  })
}

// Juicy button press
animateButtonPress(button) {
  // Squash on press
  scene.tweens.add({
    targets: button,
    scaleY: 0.9,
    duration: 50,
    yoyo: true,
    ease: 'Quad.easeOut'
  })

  // Bounce back
  scene.tweens.add({
    targets: button,
    y: button.y + 2,
    duration: 50,
    yoyo: true,
    ease: 'Quad.easeOut'
  })
}

// Crop growth pop
animateCropGrowth(cropSprite) {
  // Anticipation squash
  scene.tweens.add({
    targets: cropSprite,
    scaleX: 1.1,
    scaleY: 0.9,
    duration: 100,
    ease: 'Back.easeIn',
    onComplete: () => {
      // Pop to new size
      scene.tweens.add({
        targets: cropSprite,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 200,
        ease: 'Back.easeOut',
        onComplete: () => {
          // Settle
          scene.tweens.add({
            targets: cropSprite,
            scaleX: 1.0,
            scaleY: 1.0,
            duration: 100,
            ease: 'Sine.easeOut'
          })
        }
      })
    }
  })

  // Sparkles during growth
  createGrowthSparkles(cropSprite.getCenter())
}
```

### UI Animations
```typescript
// Panel slide in
animatePanelOpen(panel) {
  panel.setAlpha(0)
  panel.setScale(0.9)
  panel.setPosition(panel.x, panel.y + 20)

  scene.tweens.add({
    targets: panel,
    alpha: 1,
    scale: 1.0,
    y: panel.originalY,
    duration: 200,
    ease: 'Back.easeOut'
  })
}

// Panel slide out
animatePanelClose(panel) {
  scene.tweens.add({
    targets: panel,
    alpha: 0,
    scale: 0.9,
    y: panel.y + 20,
    duration: 150,
    ease: 'Cubic.easeIn',
    onComplete: () => panel.destroy()
  })
}

// Progress bar fill with anticipation
animateProgressBar(bar, progress) {
  // Main fill
  scene.tweens.add({
    targets: bar.fill,
    width: bar.maxWidth * progress,
    duration: 100,
    ease: 'Cubic.easeOut'
  })

  // Pulse at milestones
  if (progress >= 0.25 && progress < 0.26):
    pulseEffect(bar, 0x22c55e)
  else if (progress >= 0.5 && progress < 0.51):
    pulseEffect(bar, 0xfbbf24)
  else if (progress >= 0.75 && progress < 0.76):
    pulseEffect(bar, 0xf97316)
  else if (progress >= 1.0):
    completionBurst(bar)
}
```

## Current Issues & Polish Needed

### Visual Effects
- [ ] Particle effects sometimes lag on low-end devices
- [ ] No particle pooling (creates/destroys constantly)
- [ ] Screen shake can be disorienting in multiplayer
- [ ] Textures lack detail and variation

### Audio
- [ ] Procedural sounds too simplistic
- [ ] No volume control in settings
- [ ] Sounds can overlap and become cacophony
- [ ] No ambient music or soundscapes

### Animation
- [ ] Many actions lack anticipation/follow-through
- [ ] UI animations too fast or too slow
- [ ] No animation for important state changes
- [ ] Multiplayer desync visible in animations

## Polish Requirements

1. **Particle Pooling System**
2. **Enhanced Texture Generation**
3. **Audio Mixing & Control**
4. **Animation Polish Pass**
5. **Performance Optimization**
6. **Accessibility Options**

## Testing Requirements

- Visual effects render at 60 FPS
- Audio plays without clipping or distortion
- Animations feel responsive (< 16ms)
- Particle system doesn't leak memory
- All effects work in multiplayer

## Success Criteria

- ✓ Game feels polished and professional
- ✓ Every action has satisfying feedback
- ✓ Visual effects enhance gameplay
- ✓ Audio creates immersive atmosphere
- ✓ Performance maintained on low-end devices
