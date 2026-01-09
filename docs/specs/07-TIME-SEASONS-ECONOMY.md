# Time, Seasons & Economy System Specification

## Overview
Day/night cycle, seasonal progression, in-game economy with gold currency, shop system, and shipping bin for selling crops.

---

## PART 1: TIME & DAY/NIGHT CYCLE

### Current Implementation

#### Files
- `src/game/systems/TimeManager.ts` - Time progression
- `src/game/data/SeasonRegistry.ts` - Season definitions
- `src/game/scenes/FarmScene.ts` - Day/night overlay rendering
- `src/game/scenes/UIScene.ts` - Time display UI

### Architecture

#### Time System
```typescript
class TimeManager {
  private gameTime: number = 360  // Minutes since 6 AM
  private currentDay: number = 1
  private currentSeason: Season = Season.SPRING
  private currentYear: number = 1
  private isPaused: boolean = false

  // Time progression
  private timeScale: number = 60  // 1 real second = 60 game seconds (1 minute)
}

// Time of day mapping
6:00 AM = 0 minutes (day start)
12:00 PM = 360 minutes (noon)
6:00 PM = 720 minutes (evening)
2:00 AM = 1200 minutes (day end, force sleep)
```

#### Time Progression
```typescript
update(delta: number) {
  if (isPaused) return

  // Advance time
  gameTime += (delta / 1000) * timeScale  // Convert ms to game minutes

  // Check for day transition
  if (gameTime >= 1200):  // 2 AM
    advanceToNextDay()
}

advanceToNextDay() {
  currentDay++
  gameTime = 360  // Reset to 6 AM

  // Check for season transition (28 days per season)
  if (currentDay > 28):
    currentDay = 1
    advanceToNextSeason()

  emit('day-changed', currentDay, currentSeason)
  emit('new-day-6am')  // For crop growth, etc.
}

advanceToNextSeason() {
  seasonOrder = [SPRING, SUMMER, FALL, WINTER]
  currentSeasonIndex = (currentSeasonIndex + 1) % 4
  currentSeason = seasonOrder[currentSeasonIndex]

  // Year increments after winter
  if (currentSeason === SPRING):
    currentYear++

  emit('season-changed', currentSeason)
}
```

### Day/Night Visual System

#### Overlay Tint
```typescript
// Dark overlay that increases at night
dayNightOverlay = scene.add.rectangle(
  0, 0,
  mapWidth, mapHeight,
  0x000033,  // Dark blue-ish
  0.0  // Alpha starts at 0 (transparent)
)
dayNightOverlay.setOrigin(0, 0)
dayNightOverlay.setDepth(15)  // Above world, below UI

// Update overlay based on time
updateDayNightOverlay() {
  hour = getHourOfDay(gameTime)

  // Calculate darkness intensity
  if (hour >= 6 && hour < 18):  // 6 AM - 6 PM
    // Daytime
    intensity = 0.0
  else if (hour >= 18 && hour < 20):  // 6 PM - 8 PM
    // Sunset transition
    intensity = lerp(0.0, 0.5, (hour - 18) / 2)
  else if (hour >= 20 || hour < 4):  // 8 PM - 4 AM
    // Night
    intensity = 0.5
  else:  // 4 AM - 6 AM
    // Sunrise transition
    intensity = lerp(0.5, 0.0, (hour - 4) / 2)

  dayNightOverlay.setAlpha(intensity)
}
```

#### Season Color Tint
```typescript
// Subtle color overlay for each season
seasonOverlay = scene.add.rectangle(...)
seasonOverlay.setBlendMode(Phaser.BlendModes.MULTIPLY)

updateSeasonOverlay() {
  switch (currentSeason):
    case SPRING:
      color = 0xd4f1d4  // Light green tint
      intensity = 0.1

    case SUMMER:
      color = 0xfff4e6  // Golden/warm tint
      intensity = 0.15

    case FALL:
      color = 0xffcc99  // Orange tint
      intensity = 0.2

    case WINTER:
      color = 0xe6f2ff  // Blue/cold tint
      intensity = 0.25

  seasonOverlay.setFillStyle(color)
  seasonOverlay.setAlpha(intensity)
}
```

### Time Display UI
```typescript
// Top-right corner
drawTimeDisplay(x, y) {
  // Format time as 12-hour
  hour = floor(gameTime / 60)
  minute = gameTime % 60
  hour12 = hour % 12 || 12
  ampm = hour < 12 ? 'AM' : 'PM'

  timeText = `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`

  drawText(timeText, x, y, {
    fontSize: '14px',
    color: '#ffffff',
    stroke: '#000000',
    strokeThickness: 2
  })

  // Day and season
  drawText(`Day ${currentDay} of ${currentSeason}`, x, y+20, {
    fontSize: '12px',
    color: seasonColors[currentSeason]
  })

  // Year
  drawText(`Year ${currentYear}`, x, y+40, {
    fontSize: '10px',
    color: '#9ca3af'
  })
}
```

### Sleep System

#### Bed Interaction
```typescript
onInteractWithBed() {
  // Must be player's own bed (not in multiplayer guest)
  if (!isOwnBed) return

  // Confirm sleep dialog
  showConfirmDialog("Sleep until tomorrow?", (confirmed) => {
    if (confirmed):
      triggerSleep()
  })
}

triggerSleep() {
  // Fade to black
  camera.fade(1000, 0, 0, 0)

  // Wait for fade complete
  await sleep(1000)

  // Advance time to next day
  timeManager.advanceToNextDay()

  // Restore health/stamina
  player.setHealth(player.getMaxHealth())
  survivalSystem.setStamina(survivalSystem.getMaxStamina())
  survivalSystem.setHunger(survivalSystem.getMaxHunger())

  // Process overnight events
  farmingSystem.onDayChange()
  economySystem.processShippingBin()

  // Fade back in
  camera.fade(1000, 0, 0, 0, true)  // Fade in

  emit('player-slept')
}
```

---

## PART 2: ECONOMY SYSTEM

### Current Implementation

#### Files
- `src/game/systems/EconomySystem.ts` - Gold, shop, shipping
- `src/game/scenes/UIScene.ts` - Shop UI panel
- `src/game/scenes/FarmScene.ts` - Shop sign interaction

### Architecture

#### Gold System
```typescript
class EconomySystem {
  private gold: number = 500  // Starting gold

  addGold(amount: number) {
    gold += amount
    emit('gold-changed', gold)

    // Show floating text
    showFloatingText(`+${amount}g`, color: 0xffd700)
  }

  removeGold(amount: number): boolean {
    if (gold < amount) return false

    gold -= amount
    emit('gold-changed', gold)

    // Show floating text
    showFloatingText(`-${amount}g`, color: 0xff4444)
    return true
  }

  getGold(): number {
    return gold
  }
}
```

#### Gold Display UI
```typescript
// Top-right corner, below time
drawGoldDisplay(x, y) {
  // Gold icon (coin)
  drawCircle(x, y+7, 8, 0xffd700)
  drawText('G', x, y+3, { fontSize: '10px', color: '#000000' })

  // Amount
  drawText(gold.toLocaleString(), x+20, y, {
    fontSize: '14px',
    color: '#ffd700',
    stroke: '#000000',
    strokeThickness: 2
  })
}
```

### Shop System

#### Shop Inventory
```typescript
// Seasonal seed shop
interface ShopItem {
  itemType: ItemType
  price: number
  stock: number  // -1 = infinite
  seasonal: boolean
}

getShopInventory(season: Season): ShopItem[] {
  items = []

  // Seasonal seeds
  switch (season):
    case SPRING:
      items.push(
        { itemType: PARSNIP_SEEDS, price: 20, stock: -1 },
        { itemType: POTATO_SEEDS, price: 50, stock: -1 },
        { itemType: CAULIFLOWER_SEEDS, price: 80, stock: -1 },
        { itemType: TULIP_SEEDS, price: 20, stock: -1 },
        { itemType: CARROT_SEEDS, price: 30, stock: -1 }
      )

    case SUMMER:
      items.push(
        { itemType: MELON_SEEDS, price: 80, stock: -1 },
        { itemType: TOMATO_SEEDS, price: 50, stock: -1 },
        { itemType: CORN_SEEDS, price: 150, stock: -1 },
        { itemType: SUNFLOWER_SEEDS, price: 40, stock: -1 }
      )

    case FALL:
      items.push(
        { itemType: PUMPKIN_SEEDS, price: 100, stock: -1 },
        { itemType: EGGPLANT_SEEDS, price: 20, stock: -1 },
        { itemType: CRANBERRY_SEEDS, price: 240, stock: -1 },
        { itemType: WHEAT_SEEDS, price: 10, stock: -1 }
      )

    case WINTER:
      items.push(
        // No crops grow in winter
        // Sell tools, materials instead
      )

  // Always available items
  items.push(
    { itemType: BASIC_FERTILIZER, price: 100, stock: -1 },
    { itemType: QUALITY_FERTILIZER, price: 200, stock: -1 }
  )

  return items
}
```

#### Shop UI
```typescript
// Triggered by interacting with shop sign
onInteractWithShop() {
  shopInventory = economySystem.getShopInventory(currentSeason)
  openShopPanel(shopInventory)
  pausePlayerMovement()
}

drawShopPanel(x, y, inventory) {
  panel = createPanel(x, y, 500, 400)

  // Header
  drawText("SHOP", x+10, y+10, { fontSize: '18px' })
  drawText(`Gold: ${gold}g`, x+350, y+10, { color: 0xffd700 })

  // Item list
  selectedItemIndex = 0
  scrollOffset = 0

  for (i = scrollOffset; i < scrollOffset + 8; i++):
    item = inventory[i]
    itemY = y + 50 + (i - scrollOffset) * 40

    // Selection highlight
    if (i === selectedItemIndex):
      drawRect(x+10, itemY, 460, 35, 0x3b82f6)

    // Item icon
    drawItemIcon(item.itemType, x+15, itemY+2, 30)

    // Item name
    drawText(itemDef.name, x+50, itemY+5, { fontSize: '14px' })

    // Price
    canAfford = gold >= item.price
    priceColor = canAfford ? 0x22c55e : 0xef4444
    drawText(`${item.price}g`, x+350, itemY+5, { color: priceColor })

    // Stock (if limited)
    if (item.stock >= 0):
      drawText(`Stock: ${item.stock}`, x+420, itemY+5)

  // Controls
  drawText("[W/S] Select  [E] Buy  [ESC] Close", x+10, y+370, {
    fontSize: '12px',
    color: '#9ca3af'
  })
}

onBuyItem(shopItem) {
  // Validation
  if (!economySystem.hasGold(shopItem.price)):
    showError("Not enough gold!")
    playSound('error')
    return

  // Check inventory space
  if (inventory.isFull()):
    showError("Inventory full!")
    playSound('error')
    return

  // Process purchase
  economySystem.removeGold(shopItem.price)
  inventory.addItem(shopItem.itemType, 1)

  // Update stock
  if (shopItem.stock > 0):
    shopItem.stock--

  // Feedback
  playSound('purchase')
  showFloatingText(`Bought ${itemDef.name}!`)
}
```

### Shipping Bin System

#### Shipping Bin Interaction
```typescript
// Chest-like object for selling items
onInteractWithShippingBin() {
  selectedItem = inventory.getSelectedItem()

  if (!selectedItem.itemType):
    showMessage("Hold an item to ship")
    return

  // Can only ship sellable items (not tools)
  if (!isSellable(selectedItem.itemType)):
    showMessage("Cannot ship this item")
    return

  // Add to shipping bin
  shippingBin.addItem(selectedItem.itemType, 1)
  inventory.removeItem(selectedItem.itemType, 1)

  // Preview value
  sellPrice = getSellPrice(selectedItem.itemType)
  showFloatingText(`Shipping: ${sellPrice}g`, position: binPosition)

  playSound('item_add')
}
```

#### Overnight Processing
```typescript
// Called when player sleeps
processShippingBin() {
  totalValue = 0

  for (itemType, count) in shippingBin:
    itemValue = getSellPrice(itemType)
    totalValue += itemValue * count

  if (totalValue > 0):
    economySystem.addGold(totalValue)

    // Show earnings report on wake up
    showEarningsReport(totalValue, shippingBin.items)

  shippingBin.clear()
}

showEarningsReport(total, items) {
  panel = createReportPanel()

  drawText("Earnings Report", x, y)
  drawText("────────────────", x, y+20)

  for (itemType, count) in items:
    price = getSellPrice(itemType)
    subtotal = price * count

    drawText(`${itemDef.name} x${count}`, x, y+40+index*20)
    drawText(`${subtotal}g`, x+200, y+40+index*20)

  drawText("────────────────", x, y+140)
  drawText(`Total: ${total}g`, x, y+160, {
    fontSize: '16px',
    color: 0xffd700
  })

  // Auto-close after 3 seconds or press key
}
```

## Current Issues & Polish Needed

### Time System
- [ ] Time passes too fast early game
- [ ] No way to pause time
- [ ] Day/night transition too abrupt
- [ ] Can't tell time without opening UI
- [ ] 2 AM force-sleep feels arbitrary

### Seasons
- [ ] Season transitions don't feel special
- [ ] No seasonal events or festivals
- [ ] Winter is empty (no crops)
- [ ] Season tint too subtle

### Economy
- [ ] Shop prices not well balanced
- [ ] No price fluctuations or sales
- [ ] Shipping bin not intuitive
- [ ] Gold accumulates too quickly late game
- [ ] No investments or gold sinks

### UX
- [ ] Shop UI cramped and hard to navigate
- [ ] Can't see item descriptions in shop
- [ ] No bulk buy option
- [ ] Earnings report disappears too fast
- [ ] Gold display sometimes hidden

## Polish Requirements

### 1. Improved Time Progression
```typescript
// Adjustable time scale
TIME_SCALES = {
  SLOW: 30,     // 1 real sec = 30 game secs (2x slower)
  NORMAL: 60,   // Default
  FAST: 120     // 2x faster
}

// Pause time toggle (P key)
onPressPause() {
  isPaused = !isPaused
  showNotification(isPaused ? "Time paused" : "Time resumed")
}

// Smooth day/night transitions
updateDayNightOverlay() {
  // Use smooth easing instead of linear
  intensity = calculateIntensity(gameTime)
  targetAlpha = intensity

  // Tween to target over 5 seconds
  tween dayNightOverlay.alpha to targetAlpha
  duration: 5000ms
  ease: 'Sine.easeInOut'
}
```

### 2. Enhanced Season Transitions
```typescript
onSeasonChange(newSeason) {
  // Season transition cutscene
  pauseGame()

  // Fade to white
  camera.fade(1000, 255, 255, 255)

  await sleep(1000)

  // Show season splash screen
  showSeasonSplash(newSeason)
  // Image/animation for each season
  // "Spring has arrived!"
  // Show seasonal crops, weather, etc.

  await sleep(3000)

  // Fade back in
  camera.fade(1000, 255, 255, 255, true)

  resumeGame()
}

// Seasonal weather particles
updateSeasonalEffects() {
  switch (currentSeason):
    case SPRING:
      // Occasional flower petals
      if (random() < 0.1):
        createPetalParticle()

    case SUMMER:
      // Heat shimmer effect
      addHeatDistortion()

    case FALL:
      // Falling leaves
      createLeafParticle()

    case WINTER:
      // Snow particles
      createSnowParticle()
}
```

### 3. Shop Improvements
```typescript
// Bulk buy
onBuyItem(shopItem) {
  // Hold shift for bulk purchase
  if (Input.keyboard.shift.isDown):
    showQuantityDialog("How many?", max: min(gold / price, 99))
    quantity = await getQuantity()

    totalCost = price * quantity
    economySystem.removeGold(totalCost)
    inventory.addItem(itemType, quantity)
  else:
    // Regular single purchase
}

// Item preview panel
drawItemPreview(item) {
  panel = createPreviewPanel()

  // Large icon
  drawItemIcon(item.itemType, x, y, 80)

  // Name and description
  drawText(itemDef.name, x, y+90, { fontSize: '16px' })
  drawText(itemDef.description, x, y+110, {
    fontSize: '12px',
    wordWrap: true
  })

  // For seeds: show crop info
  if (isSeed(item.itemType)):
    cropType = seedToCrop(item.itemType)
    cropDef = getCropDefinition(cropType)

    drawText(`Days to grow: ${cropDef.daysToGrow}`, x, y+150)
    drawText(`Sell price: ${cropDef.sellPrice}g`, x, y+170)
    drawText(`Profit: ${cropDef.sellPrice - item.price}g`, x, y+190, {
      color: profitColor
    })
}

// Sales and discounts
getDailyDeals(): ShopItem[] {
  // Random item on sale each day
  seedIndex = (currentDay + currentSeason) % SEED_COUNT
  saleItem = SEEDS[seedIndex]

  saleItem.price = saleItem.price * 0.7  // 30% off
  saleItem.onSale = true

  return [saleItem]
}
```

### 4. Enhanced Shipping Bin
```typescript
// Visual indicator of bin contents
drawShippingBinPreview(binPosition) {
  itemCount = shippingBin.getItemCount()

  if (itemCount > 0):
    // Show count badge
    drawCircle(binX+12, binY-5, 8, 0xef4444)
    drawText(itemCount, binX+12, binY-5, {
      fontSize: '10px',
      color: '#ffffff'
    })

    // Show projected earnings
    projectedValue = shippingBin.calculateTotalValue()
    drawText(`~${projectedValue}g`, binX, binY-20, {
      color: 0xffd700
    })
}

// Shipping bin UI panel
onInteractWithBinHoldShift() {
  // View/manage bin contents
  openShippingBinPanel()

  drawBinContents() {
    for (itemType, count) in shippingBin:
      drawItemRow(itemType, count, getSellPrice(itemType) * count)

      // Remove button
      drawButton("X", x+450, y, 20, 20, onclick: () => {
        shippingBin.removeItem(itemType, 1)
        inventory.addItem(itemType, 1)
      })
  }

  drawText(`Total Value: ${totalValue}g`, x, y+300)
  drawButton("Clear All", x, y+330)
}
```

## Testing Requirements

### Automated Tests
- [ ] Time advances correctly
- [ ] Day transitions at 2 AM
- [ ] Season changes every 28 days
- [ ] Gold transactions work correctly
- [ ] Shop inventory updates each season

### Manual Testing Scenarios
1. **Full Day Cycle**
   - Start at 6 AM → Watch time progress
   - Observe day/night overlay changes
   - Reach 2 AM → Forced sleep or prompt

2. **Season Progression**
   - Play through 28 days
   - Season changes to next
   - Shop inventory updates
   - Crops wither if wrong season

3. **Shopping**
   - Buy seed with exact gold → Success
   - Try buying with insufficient gold → Error
   - Buy multiple items → Inventory fills correctly
   - Check stock decreases (if limited)

4. **Shipping**
   - Add 10 crops to bin
   - Sleep
   - Wake up → Earnings report shows
   - Gold increased by correct amount
   - Bin is empty

### Performance Benchmarks
- Time updates at 60 FPS
- Shop UI renders without lag
- Season transition smooth (no frame drops)
- Multiplayer time sync < 100ms

## Success Criteria

### Time System
- ✓ Time progresses at comfortable pace
- ✓ Day/night cycle visually clear
- ✓ Season transitions feel special
- ✓ Sleep mechanics intuitive

### Economy
- ✓ Prices feel balanced
- ✓ Gold accumulation appropriate
- ✓ Shop easy to navigate
- ✓ Shipping bin useful and clear

### Visual Quality
- ✓ Time of day affects lighting realistically
- ✓ Seasonal colors enhance atmosphere
- ✓ Shop UI clean and organized
- ✓ Gold display always visible

### Balance
- ✓ Early game not too slow
- ✓ Late game has meaningful gold sinks
- ✓ Seasonal crops add strategic planning
- ✓ Profit margins encouraging but not broken
