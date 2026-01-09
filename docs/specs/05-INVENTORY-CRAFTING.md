# Inventory & Crafting System Specification

## Overview
36-slot inventory with 9-slot hotbar, item stacking, tool management, recipe-based crafting system with hand-crafting and workbench tiers.

## Current Implementation

### Files
- `src/game/systems/InventorySystem.ts` - Inventory management
- `src/game/systems/CraftingSystem.ts` - Crafting logic
- `src/game/data/ItemRegistry.ts` - 224 item definitions
- `src/game/data/CraftingRegistry.ts` - 20+ recipes
- `src/game/scenes/UIScene.ts` - UI rendering (hotbar, crafting panels)

---

## PART 1: INVENTORY SYSTEM

### Architecture

#### Slot Structure
```typescript
interface InventorySlot {
  itemType: ItemType | null  // null = empty slot
  count: number               // Stack count (1-99 typically)
}

// 36 total slots
Slots 0-8: Hotbar (visible and quickly accessible)
Slots 9-35: Backpack (accessed via inventory screen)
```

#### Item Categories
```typescript
enum ItemCategory {
  TOOL,              // Non-stackable (max 1)
  RESOURCE,          // Stackable (max 99)
  MATERIAL,          // Stackable (max 99)
  CONSUMABLE,        // Stackable (max 99)
  PLACEABLE,         // Stackable (max 99)
  SEED,              // Stackable (max 99)
  ANIMAL_PRODUCT,    // Stackable (max 99)
  ORE,               // Stackable (max 99)
  MONSTER_DROP,      // Stackable (max 99)
  EQUIPMENT,         // Non-stackable (max 1)
  GIFT               // Stackable (max 99)
}
```

### Core Operations

#### Adding Items
```typescript
addItem(itemType: ItemType, count: number): { added: number, overflow: number } {
  remaining = count
  maxStack = getMaxStack(itemType)

  // Phase 1: Stack with existing items
  if (isStackable(itemType)):
    for each slot with itemType:
      if (slot.count < maxStack):
        canAdd = min(remaining, maxStack - slot.count)
        slot.count += canAdd
        remaining -= canAdd
        emit('slot-updated', slot)

  // Phase 2: Fill empty slots
  for each empty slot and remaining > 0:
    canAdd = stackable ? min(remaining, maxStack) : 1
    slot.itemType = itemType
    slot.count = canAdd
    remaining -= canAdd
    emit('slot-updated', slot)

  return { added: count - remaining, overflow: remaining }
}
```

#### Removing Items
```typescript
removeItem(itemType: ItemType, count: number): boolean {
  if (!hasItem(itemType, count)) return false

  remaining = count

  // Remove from slots (reverse order to preserve hotbar)
  for i = slots.length-1 to 0:
    if (slot[i].itemType === itemType):
      toRemove = min(remaining, slot[i].count)
      slot[i].count -= toRemove
      remaining -= toRemove

      if (slot[i].count === 0):
        slot[i].itemType = null

      emit('slot-updated', i, slot[i])

  emit('inventory-changed')
  return true
}
```

### Hotbar System

#### Slot Selection
```typescript
// Keyboard: 1-9 keys
// Mouse wheel: scroll through slots
selectedSlot: number = 0  // 0-8

setSelectedSlot(index: number) {
  if (index < 0 || index >= 9) return
  selectedSlot = index
  emit('slot-selected', index)
}

// Mouse wheel scrolling
onMouseWheel(delta) {
  if (delta > 0):
    selectedSlot = (selectedSlot + 1) % 9
  else:
    selectedSlot = (selectedSlot + 8) % 9  // +8 = -1 mod 9
  emit('slot-selected', selectedSlot)
}
```

#### Current Tool/Item
```typescript
getSelectedItem(): InventorySlot {
  return getSlot(selectedSlot)
}

// Used by systems
farmingSystem.setCurrentTool(inventory.getSelectedItem().itemType)
harvestSystem.setCurrentTool(inventory.getSelectedItem().itemType)
```

### Item Icons

#### Icon Generation
```typescript
// UIScene.ts - Procedurally drawn icons
drawToolIcon(toolType: ToolType, x, y, size) {
  switch(toolType) {
    case AXE:
      drawAxeShape(x, y, size)
      color: 0x8b4513 (brown handle), 0x808080 (gray blade)

    case PICKAXE:
      drawPickShape(x, y, size)
      color: 0x8b4513 (handle), 0x696969 (darker blade)

    case HOE:
      drawHoeShape(x, y, size)
      color: 0x8b4513 (handle), 0xa0522d (copper blade)

    case WATERING_CAN:
      drawCanShape(x, y, size)
      color: 0x4682b4 (steel blue)

    // Tool tiers add color tint
    COPPER: Add 0xb87333 tint
    IRON: Add 0xc0c0c0 tint
    GOLD: Add 0xffd700 tint
    IRIDIUM: Add 0xff00ff tint
  }
}

drawResourceIcon(resourceType: ItemType, x, y, size) {
  switch(resourceType) {
    case WOOD:
      drawLogShape(x, y, size)
      color: 0x8b4513 (brown)

    case STONE:
      drawRockShape(x, y, size)
      color: 0x808080 (gray)

    case BERRY:
      drawBerryCluster(x, y, size)
      color: 0xff0000 (red)

    case ORE:
      drawOreChunk(x, y, size)
      color: Varies by ore type
  }
}
```

### UI Rendering

#### Hotbar Display
```typescript
// Bottom center of screen
Position: (screenWidth/2 - 180, screenHeight - 60)
Size: 360px wide, 48px tall

for (i = 0; i < 9; i++):
  slotX = startX + i * 40
  slot = inventory.getSlot(i)

  // Slot background
  if (i === selectedSlot):
    drawRect(slotX, slotY, 36, 36, 0x3b82f6)  // Blue highlight
  else:
    drawRect(slotX, slotY, 36, 36, 0x374151)  // Dark gray

  // Item icon
  if (slot.itemType):
    drawItemIcon(slot.itemType, slotX+2, slotY+2, 32)

    // Stack count (if stackable and > 1)
    if (slot.count > 1):
      drawText(slot.count, slotX+28, slotY+28, {
        fontSize: '10px',
        color: '#ffffff',
        stroke: '#000000'
      })
```

---

## PART 2: CRAFTING SYSTEM

### Architecture

#### Recipe Structure
```typescript
interface RecipeDefinition {
  id: string
  name: string
  category: 'materials' | 'tools' | 'building' | 'furniture'
  ingredients: {
    itemType: ItemType
    count: number
  }[]
  output: {
    itemType: ItemType
    count: number
  }
  craftTime: number  // milliseconds
  handCraftable: boolean  // Can craft without workbench
}
```

#### Recipe Registry
```typescript
// 20+ recipes in CraftingRegistry.ts
MATERIALS: {
  plank: Wood (1) → Plank (4)
  stone_brick: Stone (1) → Stone Brick (4)
}

TOOLS: {
  hammer: Wood (2) + Stone (2) → Hammer (1)
  [More tools require workbench]
}

BUILDING: {
  wooden_wall: Plank (2) → Wooden Wall (2)
  stone_wall: Stone Brick (2) → Stone Wall (2)
  wooden_floor: Plank (1) → Wooden Floor (2)
  wooden_fence: Wood (1) → Wooden Fence (4)
  torch: Wood (1) + Fiber (1) → Torch (4)
}

FURNITURE: {
  workbench: Wood (4) + Stone (2) → Workbench (1) [Hand craftable]
  chest: Plank (4) → Chest (1)
  bed: Plank (4) + Fiber (6) → Bed (1) [Requires workbench]
  table: Plank (4) → Table (1)
  chair: Plank (2) → Chair (1)
  furnace: Stone (8) → Furnace (1) [Requires workbench]
}
```

### Crafting Mechanics

#### Hand Crafting (C key)
```typescript
onOpenHandCrafting() {
  recipes = getHandCraftableRecipes()
  openCraftingPanel(recipes)
  pausePlayerMovement()
}

// Filtered recipes
getHandCraftableRecipes(): RecipeDefinition[] {
  return ALL_RECIPES.filter(r => r.handCraftable === true)
}
```

#### Workbench Crafting (Interact with workbench)
```typescript
onInteractWithWorkbench() {
  recipes = getAllRecipes()
  openCraftingPanel(recipes)
  pausePlayerMovement()
}
```

### Crafting UI

#### Panel Layout
```typescript
// Modal overlay, center of screen
Position: (screenWidth/2 - 250, screenHeight/2 - 200)
Size: 500px wide, 400px tall
Background: 0x1e293b (dark slate)

Layout:
  ┌────────────────────────────────┐
  │  CRAFTING                  [X] │
  │────────────────────────────────│
  │  [Recipe List]    [Preview]    │
  │  ▼ Wooden Planks  ┌──────────┐ │
  │  ▼ Stone Bricks   │  Icon    │ │
  │    Wooden Wall    │  Name    │ │
  │    Stone Wall     │  Desc    │ │
  │    Torch          │ Materials:│ │
  │    ...            │ ✓ Wood x1│ │
  │                   │ ✗ Stone  │ │
  │  [W/S to scroll]  │ [Craft]  │ │
  └────────────────────────────────┘

selectedRecipeIndex: number = 0
maxVisibleRecipes: number = 8
scrollOffset: number = 0
```

#### Recipe List Display
```typescript
for (i = scrollOffset; i < scrollOffset + maxVisibleRecipes; i++):
  recipe = recipes[i]
  y = startY + (i - scrollOffset) * 32

  // Selection highlight
  if (i === selectedRecipeIndex):
    drawRect(x, y, 200, 30, 0x3b82f6)  // Blue

  // Recipe name
  canCraft = hasAllIngredients(recipe)
  color = canCraft ? 0xffffff : 0x6b7280  // White or gray
  drawText(recipe.name, x+5, y+5, { color })

  // Scroll indicator
  if (scrollOffset > 0):
    drawText("▲ More above", topX, topY-15)
  if (scrollOffset + maxVisibleRecipes < recipes.length):
    drawText("▼ More below", bottomX, bottomY+5)
```

#### Recipe Preview Panel
```typescript
recipe = recipes[selectedRecipeIndex]

// Output item icon (large)
drawItemIcon(recipe.output.itemType, x+50, y+20, 64)

// Recipe name
drawText(recipe.name, x+10, y+100, {
  fontSize: '16px',
  fontWeight: 'bold',
  color: '#ffffff'
})

// Description
drawText(itemDef.description, x+10, y+120, {
  fontSize: '12px',
  color: '#9ca3af',
  wordWrap: { width: 180 }
})

// Ingredients list
drawText("Materials:", x+10, y+160, { color: '#f3f4f6' })

for (ingredient in recipe.ingredients):
  hasEnough = inventory.hasItem(ingredient.itemType, ingredient.count)
  icon = hasEnough ? '✓' : '✗'
  color = hasEnough ? 0x22c55e : 0xef4444

  drawText(
    `${icon} ${itemDef.name} x${ingredient.count}`,
    x+10, y+180 + index*20,
    { color }
  )

// Craft button
canCraft = hasAllIngredients(recipe)
buttonColor = canCraft ? 0x22c55e : 0x6b7280
drawButton("Craft (E)", x+10, y+300, 180, 40, buttonColor)
```

### Crafting Process

#### Craft Execution
```typescript
onPressCraft() {
  recipe = selectedRecipe

  // Final validation
  if (!hasAllIngredients(recipe)):
    showError("Missing materials!")
    playErrorSound()
    return

  // Consume ingredients
  for ingredient in recipe.ingredients:
    inventory.removeItem(ingredient.itemType, ingredient.count)

  // Show progress bar
  craftingInProgress = true
  craftProgress = 0
  craftTimeTotal = recipe.craftTime

  // Start progress animation
  onUpdate(delta) {
    if (!craftingInProgress) return

    craftProgress += delta
    progressPercent = craftProgress / craftTimeTotal

    if (progressPercent >= 1.0):
      completeCraft(recipe)
  }
}

completeCraft(recipe) {
  // Add output to inventory
  result = inventory.addItem(recipe.output.itemType, recipe.output.count)

  if (result.overflow > 0):
    showWarning(`Inventory full! Lost ${result.overflow} items`)

  // Feedback
  playSound('craft_complete')
  showFloatingText(`+${recipe.output.count} ${recipe.output.name}`)
  flashCraftButton(green)

  craftingInProgress = false
  craftProgress = 0
}
```

## Current Issues & Polish Needed

### Inventory UX
- [ ] No visual feedback when inventory full
- [ ] Can't drag/drop items between slots
- [ ] No quick-stack or sort options
- [ ] Hotbar selection indicator too subtle
- [ ] No item tooltips on hover

### Crafting UX
- [ ] Recipe list not searchable/filterable
- [ ] No recipe categories for organization
- [ ] Can't see crafted item count in output
- [ ] Progress bar is basic (no anticipation)
- [ ] Can't queue multiple crafts

### Visual Polish
- [ ] Item icons too simple (basic shapes)
- [ ] No quality indicators on items (Silver/Gold crops)
- [ ] Stack count text sometimes hard to read
- [ ] Crafting panel feels cramped

### Balance
- [ ] Hand crafting too limited (only 5-6 recipes)
- [ ] Some recipes give too much output (1 wood → 4 planks)
- [ ] No recipe unlocking/progression

## Polish Requirements

### 1. Enhanced Item Icons
```typescript
// Add detail and shading to icons
drawToolIcon(tool, x, y, size) {
  // Base shape with gradient
  gradient = createGradient(lightColor, darkColor, angle: 45deg)

  // Add highlights and shadows
  drawHighlight(x+2, y+2, size-4, 0xffffff, alpha: 0.3)
  drawShadow(x+size-2, y+size-2, 0x000000, alpha: 0.5)

  // Tool tier gem/indicator
  if (tier > 0):
    gemColor = TIER_COLORS[tier]
    drawGem(x+size-6, y+2, 4, gemColor)
}

// Quality stars for crops
drawQualityStars(x, y, quality) {
  stars = {
    SILVER: 1,
    GOLD: 2,
    IRIDIUM: 3
  }

  for (i = 0; i < stars[quality]; i++):
    drawStar(x + i*4, y, 3, starColor[quality])
}
```

### 2. Inventory Management Features
```typescript
// Drag and drop
onSlotMouseDown(slotIndex) {
  draggedSlot = slotIndex
  draggedItem = inventory.getSlot(slotIndex)
  showDragGhost(draggedItem)
}

onSlotMouseUp(slotIndex) {
  if (draggedSlot !== null):
    inventory.swapSlots(draggedSlot, slotIndex)
    emit('slot-swap', draggedSlot, slotIndex)
    draggedSlot = null
}

// Quick stack (Shift+Click)
onSlotShiftClick(slotIndex) {
  item = inventory.getSlot(slotIndex)
  // Move all matching items to/from hotbar
  quickStackItem(item.itemType)
}

// Sort inventory
sortInventory(mode: 'type' | 'quantity' | 'rarity') {
  // Reorganize slots based on mode
  // Keep hotbar untouched or move to optimal layout
}
```

### 3. Crafting Panel Improvements
```typescript
// Category tabs
drawCategoryTabs(x, y) {
  tabs = ['All', 'Materials', 'Tools', 'Building', 'Furniture']

  for (i, tab in tabs):
    isSelected = (selectedCategory === tab)
    color = isSelected ? 0x3b82f6 : 0x374151

    drawTab(x + i*80, y, 75, 30, color)
    drawText(tab, x + i*80 + 10, y + 8, { color: '#ffffff' })
}

// Search/filter
drawSearchBox(x, y) {
  drawInput(x, y, 200, 30, searchQuery)
  drawIcon('🔍', x+175, y+7)

  // Filter recipes by search
  filteredRecipes = recipes.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  )
}

// Craft multiple
drawQuantitySelector(x, y) {
  drawText("Craft:", x, y)
  drawButton("-", x+50, y, 20, 20)
  drawText(craftQuantity, x+75, y)
  drawButton("+", x+100, y, 20, 20)
  drawButton("Max", x+130, y, 40, 20)
}

onCraftMultiple(quantity) {
  for (i = 0; i < quantity && hasIngredients; i++):
    craft(recipe)
}
```

### 4. Enhanced Crafting Feedback
```typescript
// Progress bar with anticipation
drawCraftingProgress(progress) {
  // Main bar
  fillPercent = easeOutCubic(progress)
  drawProgressBar(x, y, width * fillPercent, height, 0x3b82f6)

  // Sparkle effect at leading edge
  if (progress > 0 && progress < 1):
    sparkleX = x + width * fillPercent
    drawSparkles(sparkleX, y, count: 3)

  // Pulse at completion
  if (progress >= 0.95):
    pulseScale = 1.0 + sin(time * 10) * 0.1
    scale progress bar
}

// Completion burst
onCraftComplete() {
  // Icon flies from crafting panel to inventory
  iconSprite = createFlyingIcon(recipe.output.itemType)

  tween iconSprite:
    from: craftButtonPos
    to: inventorySlotPos
    duration: 600ms
    ease: 'Cubic.easeOut'

  // Particle burst at destination
  createParticleBurst(inventorySlotPos, color: gold)

  // Screen flash
  camera.flash(100, 255, 215, 0, 0.2)

  // Success sound
  playSound('craft_success', { pitch: 1.2, volume: 0.5 })
}
```

## Testing Requirements

### Automated Tests
- [ ] Add/remove items correctly
- [ ] Stacking logic works for all items
- [ ] Hotbar selection wraps around (8 → 0, 0 → 8)
- [ ] All recipes craftable with correct ingredients
- [ ] Inventory persists across save/load

### Manual Testing Scenarios
1. **Inventory Stress Test**
   - Fill all 36 slots with different items
   - Try adding more items → should show "Inventory full" message
   - Remove items from middle → new items fill those slots first

2. **Stacking Test**
   - Have Wood in slots 0, 5, 10 (10, 50, 30 count)
   - Add 40 Wood → should fill slot 5 (50→90), then slot 0 (10→60)
   - Remove 95 Wood → should empty slot 10, then slot 5, then slot 0

3. **Crafting Flow**
   - Open hand crafting (C key)
   - Select "Wooden Planks" recipe
   - Verify shows "✓ Wood x1"
   - Press E → progress bar fills → +4 Planks added to inventory
   - Verify Wood consumed

4. **Workbench Crafting**
   - Place workbench
   - Interact with it
   - Verify more recipes available than hand crafting
   - Craft "Bed" (requires workbench)

### Performance Benchmarks
- Inventory operations: < 1ms per operation
- Crafting UI renders at 60 FPS
- No lag when scrolling through 50+ recipes
- Multiplayer inventory sync < 50ms

## API Reference

### InventorySystem
```typescript
class InventorySystem {
  addItem(itemType: ItemType, count: number): { added: number, overflow: number }
  removeItem(itemType: ItemType, count: number): boolean
  hasItem(itemType: ItemType, count: number): boolean
  getItemCount(itemType: ItemType): number

  getSlot(index: number): InventorySlot
  setSlot(index: number, itemType: ItemType | null, count: number): void
  swapSlots(from: number, to: number): void

  getHotbarSlots(): InventorySlot[]
  getSelectedSlot(): number
  setSelectedSlot(index: number): void
  getSelectedItem(): InventorySlot

  isFull(): boolean
  getEmptySlotCount(): number

  // Serialization
  toJSON(): object
  fromJSON(data: object): void
}
```

### CraftingSystem
```typescript
class CraftingSystem {
  openHandCrafting(): void
  openWorkbenchCrafting(): void
  closeCrafting(): void

  canCraft(recipeId: string): boolean
  craft(recipeId: string): boolean
  craftMultiple(recipeId: string, quantity: number): number

  getAvailableRecipes(workbench: boolean): RecipeDefinition[]
}
```

## Success Criteria

### Usability
- ✓ Intuitive hotbar selection (keyboard + mouse)
- ✓ Clear visual feedback for item operations
- ✓ Easy to see what can/can't be crafted
- ✓ Smooth crafting workflow

### Visual Quality
- ✓ Item icons clear and recognizable
- ✓ Quality indicators visible
- ✓ Crafting panel well-organized
- ✓ Animations polished and satisfying

### Functionality
- ✓ All inventory operations work correctly
- ✓ No items lost or duplicated
- ✓ Crafting consumes correct materials
- ✓ Multiplayer syncs properly
