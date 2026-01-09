# Multiplayer System Specification

## Overview
Real-time cooperative multiplayer using Supabase Realtime for up to 4 players in shared persistent worlds with synchronized game state.

## Current Implementation

### Files
- `src/game/multiplayer/MultiplayerManager.ts` - Connection & messaging
- `src/game/multiplayer/RemotePlayerManager.ts` - Remote player rendering
- `src/game/multiplayer/WorldSyncManager.ts` - World state sync
- `src/game/entities/RemotePlayer.ts` - Networked player entity
- `src/game/ui/MultiplayerUI.ts` - Room UI and player list
- `src/lib/supabase.ts` - Supabase client configuration

### Architecture

#### Connection Flow
```
1. Parse URL parameters
   ?seed=world123&room=abc123

2. MultiplayerManager.initialize(playerId, playerName)
   ↓
3. Connect to Supabase channel `game-room:abc123`
   ↓
4. Track presence (broadcast player joined)
   ↓
5. Subscribe to broadcast events:
   - player_move: Position updates
   - world_change: Harvests, tilling, planting
   - time_sync: Day/time synchronization
   ↓
6. Start position broadcast (50ms intervals)
   ↓
7. Game runs with synchronized state
```

#### Network Architecture
```typescript
// Supabase Realtime Channels
channel = supabase.channel('game-room:roomId', {
  config: {
    broadcast: { self: false },  // Don't receive own messages
    presence: { key: playerId }
  }
})

// Three communication patterns:
1. Presence: Player join/leave tracking
2. Broadcast: Real-time messages (position, actions)
3. Database (not used): For persistent world state
```

### Core Systems

#### 1. Presence System
```typescript
// Track who's in the room
interface PresenceState {
  id: string
  name: string
  color: number
  joinedAt: number
}

// On connect
channel.track({
  id: localPlayerId,
  name: localPlayerName,
  color: localPlayerColor,
  joinedAt: Date.now()
})

// Events
channel.on('presence', { event: 'sync' }, () => {
  // Get all currently connected players
  presenceState = channel.presenceState()
  updateConnectedPlayersList(presenceState)
})

channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
  showNotification(`${presence.name} joined!`)
  createRemotePlayer(presence)
})

channel.on('presence', { event: 'leave' }, ({ key }) => {
  showNotification(`${key} left`)
  removeRemotePlayer(key)
})
```

#### 2. Position Synchronization
```typescript
// Broadcast local player position every 50ms
interface PlayerMoveMessage {
  type: 'player_move'
  playerId: string
  x: number              // Grid X
  y: number              // Grid Y
  facing: Direction
  isMoving: boolean
  health: number
  timestamp: number
}

// Position broadcast loop
setInterval(() => {
  pos = player.getGridPosition()

  // Only send if position changed
  if (pos != lastBroadcastPosition):
    channel.send({
      type: 'broadcast',
      event: 'player_move',
      payload: {
        playerId: localPlayerId,
        x: pos.x,
        y: pos.y,
        facing: player.getFacing(),
        isMoving: player.getIsMoving(),
        health: player.getHealth(),
        timestamp: Date.now()
      }
    })
    lastBroadcastPosition = pos
}, 50)  // 20Hz update rate

// Receive position updates
channel.on('broadcast', { event: 'player_move' }, ({ payload }) => {
  remotePlayer = getRemotePlayer(payload.playerId)

  if (!remotePlayer):
    // Create new remote player
    remotePlayer = createRemotePlayer(payload)

  // Update with interpolation
  remotePlayer.setTargetPosition(payload.x, payload.y, payload.facing)
  remotePlayer.setMoving(payload.isMoving)
  remotePlayer.setHealth(payload.health)
})
```

#### 3. World State Synchronization
```typescript
// Broadcast world changes
interface WorldChangeMessage {
  type: 'world_change'
  playerId: string
  changeType: 'harvest' | 'till' | 'plant' | 'water' | 'place' | 'remove'
  position: { x: number, y: number }
  data: any  // Change-specific data
  timestamp: number
}

// On local player harvests tree
onHarvest(tilePos, resourceType, newTileIndex) {
  // Update local world
  tileManager.setObjectTile(tilePos.x, tilePos.y, newTileIndex)

  // Broadcast to others
  multiplayerManager.broadcastWorldChange({
    changeType: 'harvest',
    position: tilePos,
    data: { newTileIndex }
  })
}

// Receive world change
channel.on('broadcast', { event: 'world_change' }, ({ payload }) => {
  if (payload.playerId === localPlayerId) return  // Ignore own

  switch (payload.changeType):
    case 'harvest':
      tileManager.setObjectTile(
        payload.position.x,
        payload.position.y,
        payload.data.newTileIndex
      )

    case 'till':
      tileManager.setGroundTile(
        payload.position.x,
        payload.position.y,
        TILE_INDICES.TILLED_SOIL
      )

    case 'plant':
      farmingSystem.createRemoteCrop(payload.position, payload.data.cropType)

    // ... handle other change types
})
```

#### 4. Time Synchronization
```typescript
// First player becomes "time host"
// Host broadcasts time every 5 seconds

interface TimeSyncMessage {
  type: 'time_sync'
  playerId: string
  gameTime: number  // Minutes since 6 AM
  day: number       // Current day
  timestamp: number
}

// Time host broadcasts
if (isTimeHost):
  setInterval(() => {
    multiplayerManager.broadcastTimeSync(
      timeManager.getGameTime(),
      timeManager.getCurrentDay()
    )
  }, 5000)

// Clients receive and sync
channel.on('broadcast', { event: 'time_sync' }, ({ payload }) => {
  // We're not the host, sync to their time
  isTimeHost = false
  timeManager.syncTime(payload.gameTime, payload.day)
})

// Host determination
onPlayerJoin():
  if (connectedPlayers.size === 0):
    isTimeHost = true  // First player is host

onTimeSync(message):
  isTimeHost = false  // Someone else is host
```

### Remote Player Rendering

#### RemotePlayer Entity
```typescript
class RemotePlayer {
  private sprite: Phaser.GameObjects.Sprite
  private nameLabel: Phaser.GameObjects.Text
  private healthBar: Phaser.GameObjects.Graphics

  private gridPosition: GridPosition
  private targetPosition: GridPosition
  private isMoving: boolean
  private facing: Direction

  // Interpolation for smooth movement
  private interpBuffer: PlayerMoveMessage[] = []
  private INTERP_DELAY = 50  // ms

  setTargetPosition(x: number, y: number, facing: Direction) {
    this.targetPosition = { x, y }
    this.facing = facing

    // Tween to target over 50ms (matches update rate)
    scene.tweens.add({
      targets: sprite,
      x: x * TILE_SIZE + TILE_SIZE/2,
      y: y * TILE_SIZE + TILE_SIZE/2,
      duration: 50,
      ease: 'Linear'
    })

    updateAnimation(facing, isMoving)
  }

  update(delta: number) {
    // Update name label position
    nameLabel.setPosition(sprite.x, sprite.y - 20)

    // Update health bar
    updateHealthBar()
  }
}
```

#### Player Colors
```typescript
// Distinguish up to 4 players
PLAYER_COLORS = [
  0x22c55e,  // Green (Player 1 - local player default)
  0x3b82f6,  // Blue (Player 2)
  0xf59e0b,  // Orange (Player 3)
  0xef4444   // Red (Player 4)
]

// Assigned on join based on join order
colorIndex = connectedPlayers.size % 4
remotePlayer.sprite.setTint(PLAYER_COLORS[colorIndex])
```

#### Name Tags
```typescript
// Display player name above sprite
nameLabel = scene.add.text(
  sprite.x,
  sprite.y - 20,
  playerName,
  {
    fontFamily: 'monospace',
    fontSize: '10px',
    color: '#ffffff',
    stroke: '#000000',
    strokeThickness: 2
  }
)
nameLabel.setOrigin(0.5)
nameLabel.setDepth(200)
```

### Room Management

#### Room Creation
```typescript
// Generate unique room ID
roomId = generateRoomId()  // 6-character alphanumeric

// Generate shareable URL
url = `${window.location.origin}?seed=world123&room=${roomId}`

// Display to user for sharing
showShareableLink(url)
```

#### Join Flow
```typescript
// URL: ?seed=world123&room=abc123

1. Parse parameters
   seed = urlParams.get('seed')
   roomId = urlParams.get('room')

2. If no room ID → Create new room
   roomId = generateRoomId()
   updateURL(seed, roomId)

3. Generate world with seed
   mapGenerator = new MapGenerator(seed)
   map = mapGenerator.generate(128, 128)

4. Connect to multiplayer
   multiplayerManager = new MultiplayerManager(roomId, seed)
   await multiplayerManager.initialize(playerId, playerName)

5. Start game with synchronized state
```

### Conflict Resolution

#### Simultaneous Harvesting
```typescript
// Problem: Two players harvest same tree at same time
// Solution: First to complete gets the resource

onHarvestStart(tilePos):
  // Check if already being harvested
  if (worldSyncManager.isResourceClaimed(tilePos)):
    showMessage("Someone else is harvesting this")
    return false

  // Claim the resource
  worldSyncManager.claimResource(tilePos, localPlayerId)
  broadcastWorldChange({
    changeType: 'claim',
    position: tilePos,
    data: { playerId: localPlayerId }
  })

onHarvestComplete(tilePos):
  // Complete harvest and release claim
  worldSyncManager.releaseResource(tilePos)
  broadcastWorldChange({
    changeType: 'harvest',
    position: tilePos,
    data: { newTileIndex: harvestedIndex }
  })
```

#### World State Consistency
```typescript
// All world changes timestamped
// If conflict (unlikely), newest timestamp wins

applyWorldChange(change: WorldChangeMessage) {
  existing = worldState.get(positionKey(change.position))

  if (existing && existing.timestamp > change.timestamp):
    // Ignore older change
    return

  // Apply change
  applyChange(change)
  worldState.set(positionKey(change.position), change)
}
```

## Current Issues & Polish Needed

### Connection Stability
- [ ] No reconnection logic on disconnect
- [ ] Timeout detection too aggressive (5 seconds)
- [ ] No graceful handling of connection errors
- [ ] Loading state not shown during connection

### Synchronization
- [ ] Position can "jump" on high latency
- [ ] Crop growth not synced (only time-host updates)
- [ ] Inventory state not synced between players
- [ ] Gold/economy not synced

### UX Issues
- [ ] No indication of who is time host
- [ ] Can't see player ping/latency
- [ ] No player kick/ban functionality
- [ ] Room full error not shown clearly
- [ ] No private rooms (anyone with link can join)

### Visual Feedback
- [ ] Remote players have no shadows
- [ ] Hard to distinguish players when overlapping
- [ ] Name tags can overlap and be unreadable
- [ ] No indication when player is harvesting

## Polish Requirements

### 1. Improved Interpolation
```typescript
// Smooth position interpolation with buffering
class RemotePlayer {
  private positionBuffer: Array<{
    pos: GridPosition,
    timestamp: number
  }> = []

  addPositionUpdate(pos: GridPosition, timestamp: number) {
    positionBuffer.push({ pos, timestamp })

    // Keep buffer at 100-150ms
    const now = Date.now()
    positionBuffer = positionBuffer.filter(p =>
      now - p.timestamp < 150
    )
  }

  update(delta: number) {
    if (positionBuffer.length < 2) return

    // Interpolate between buffered positions
    const now = Date.now() - INTERP_DELAY
    const prev = positionBuffer[0]
    const next = positionBuffer[1]

    const timeBetween = next.timestamp - prev.timestamp
    const timeElapsed = now - prev.timestamp
    const t = clamp(timeElapsed / timeBetween, 0, 1)

    // Smooth interpolation
    sprite.x = lerp(prev.pos.x, next.pos.x, easeOutCubic(t)) * TILE_SIZE
    sprite.y = lerp(prev.pos.y, next.pos.y, easeOutCubic(t)) * TILE_SIZE
  }
}
```

### 2. Connection Quality Indicators
```typescript
// Show ping/latency for each player
updatePingDisplay() {
  for player in connectedPlayers:
    ping = calculatePing(player)

    // Color code
    color = ping < 50 ? green :
            ping < 100 ? yellow :
            ping < 200 ? orange : red

    playerListUI.setPing(player.id, ping, color)

    // Show icon above slow players
    if (ping > 150):
      showSlowIcon(player.sprite)
}

// Ping calculation
calculatePing(player): number {
  now = Date.now()
  lastUpdate = player.lastUpdate
  return now - lastUpdate
}
```

### 3. Reconnection Logic
```typescript
// Auto-reconnect on disconnect
onDisconnect() {
  connectionStatus = ConnectionStatus.RECONNECTING
  showReconnectingOverlay()

  // Attempt reconnection
  reconnectAttempts = 0
  maxAttempts = 5

  reconnectInterval = setInterval(async () => {
    reconnectAttempts++

    success = await multiplayerManager.reconnect()

    if (success):
      clearInterval(reconnectInterval)
      hideReconnectingOverlay()
      showNotification("Reconnected!")
    else if (reconnectAttempts >= maxAttempts):
      clearInterval(reconnectInterval)
      showError("Failed to reconnect. Continue offline?")
  }, 2000)
}
```

### 4. Enhanced Remote Player Visuals
```typescript
// Add shadows to remote players
remotePlayer.shadow = scene.add.ellipse(
  sprite.x, sprite.y + 6,
  12, 6,
  0x000000, 0.3
)
remotePlayer.shadow.setDepth(sprite.depth - 1)

// Add activity indicators
onRemotePlayerHarvesting(playerId, tilePos) {
  player = getRemotePlayer(playerId)

  // Tool swing animation
  tween player.sprite:
    rotation: 0 -> -15deg -> 0
    duration: 400ms
    repeat: -1 (while harvesting)

  // Show action icon above head
  icon = createIcon('⛏️', player.sprite.x, player.sprite.y - 25)
  tween icon.y: y -> y - 5 -> y (bobbing)
}

// Outline on hover
onRemotePlayerHover(playerId) {
  player = getRemotePlayer(playerId)
  player.sprite.setStroke('#ffffff', 1)
  showPlayerInfo(player)  // Name, health, what they're doing
}
```

### 5. Multiplayer UI Panel
```typescript
// Press TAB to view multiplayer status
drawMultiplayerPanel() {
  panel = createPanel(x: 10, y: 10, width: 250, height: 300)

  // Room info
  drawText(`Room: ${roomId}`, 20, 30)
  drawText(`Seed: ${seed}`, 20, 50)
  drawButton("Copy Link", 20, 70, 100, 30)  // Copy invite URL

  // Player list
  drawText("Players:", 20, 120)

  for (i, player in [localPlayer, ...remotePlayers]):
    y = 140 + i * 40

    // Color indicator
    drawCircle(25, y+10, 8, player.color)

    // Name
    drawText(player.name, 40, y)

    // Status icon
    if (player.isTimeHost):
      drawIcon('👑', 200, y)  // Host crown

    // Ping
    ping = calculatePing(player)
    drawText(`${ping}ms`, 150, y, colorByPing(ping))
}
```

## Testing Requirements

### Automated Tests
- [ ] Connection establishment succeeds
- [ ] Position sync within 100ms
- [ ] World changes sync correctly
- [ ] Player join/leave detected
- [ ] Same seed generates identical worlds

### Manual Testing Scenarios
1. **Basic Multiplayer Flow**
   - Player 1 creates room → Get shareable link
   - Player 2 opens link → Sees same world
   - Both players move around → See each other's positions update
   - Player 1 harvests tree → Player 2 sees tree become stump

2. **Latency Test**
   - Simulate 100ms, 200ms, 500ms latency
   - Verify movement still smooth (interpolation working)
   - Check for position jumps or rubber-banding
   - Ensure world changes still sync

3. **Disconnect/Reconnect**
   - Player disconnects internet → Reconnecting overlay shows
   - Reconnect internet → Auto-reconnect successful
   - Verify player state preserved (position, inventory)

4. **Time Sync**
   - Host (Player 1) sleeps → Time advances for both
   - Verify Player 2's time syncs to new time
   - Check crops grow correctly for both players

5. **Conflict Resolution**
   - Both players face same tree
   - Both press E simultaneously
   - Verify only one completes harvest
   - Other player sees appropriate feedback

### Performance Benchmarks
- Position updates: < 50ms latency
- World change sync: < 100ms latency
- Supports 4 players at 60 FPS
- Memory usage: < 10MB per remote player
- No desync after 30 minutes of gameplay

## API Reference

### MultiplayerManager
```typescript
class MultiplayerManager {
  async initialize(playerId: string, playerName: string): Promise<boolean>
  async leave(): Promise<void>

  broadcastPlayerMove(x, y, facing, isMoving, health): void
  broadcastWorldChange(change: Omit<WorldChangeMessage, 'type'|'playerId'|'timestamp'>): void
  broadcastTimeSync(gameTime: number, day: number): void

  startPositionBroadcast(getPosition: () => PlayerState): void
  stopPositionBroadcast(): void

  getRoomId(): string
  getSeed(): string
  getConnectedPlayers(): PlayerState[]
  getPlayerCount(): number
  isConnected(): boolean
  isHost(): boolean

  // Events
  events.on('player-joined', (player: PlayerState) => void)
  events.on('player-left', (playerId: string) => void)
  events.on('player-moved', (player: PlayerState) => void)
  events.on('world-changed', (change: WorldChangeMessage) => void)
  events.on('time-sync', (data: { gameTime: number, day: number }) => void)
  events.on('connection-changed', (status: ConnectionStatus) => void)
}

// Static helpers
MultiplayerManager.parseUrlParams(): { seed: string, roomId: string | null }
MultiplayerManager.generateRoomUrl(seed: string, roomId: string): string
MultiplayerManager.generateRoomId(): string
```

## Configuration

### Network Parameters
```typescript
// config.ts
MULTIPLAYER = {
  MAX_PLAYERS: 4,
  POSITION_BROADCAST_RATE: 50,     // ms (20Hz)
  TIME_SYNC_RATE: 5000,             // ms (every 5s)
  CONNECTION_TIMEOUT: 10000,        // ms
  RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY: 2000,            // ms
  INTERPOLATION_DELAY: 50,          // ms
  PLAYER_COLORS: [0x22c55e, 0x3b82f6, 0xf59e0b, 0xef4444]
}
```

## Success Criteria

### Connectivity
- ✓ Reliable connection establishment
- ✓ Graceful reconnection on disconnect
- ✓ Clear connection status feedback
- ✓ Works across different networks

### Synchronization
- ✓ Smooth player movement (no jitter)
- ✓ World changes sync instantly (< 100ms)
- ✓ Time stays synchronized
- ✓ No desync after extended play

### User Experience
- ✓ Easy to invite friends (share link)
- ✓ Clear player identification (colors, names)
- ✓ Room capacity management
- ✓ Helpful status indicators

### Performance
- ✓ 60 FPS with 4 players
- ✓ Low bandwidth usage
- ✓ No memory leaks
- ✓ Minimal latency impact
