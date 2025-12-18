# Slither.io-style Multiplayer Snake Game - Architecture Plan

## Overview

A fully-functional multiplayer browser game inspired by slither.io with a fun, dynamic atmosphere. Players control colorful snakes, collect glowing orbs to grow, can boost with length sacrifice, and compete against each other.

## System Architecture

```mermaid
graph TB
    subgraph Client Layer
        Browser[HTML5 Browser]
        Canvas[Canvas Renderer]
        GameClient[Game Client JS]
        AudioEngine[Audio Engine]
    end
    
    subgraph Server Layer
        NodeServer[Node.js Server]
        WSHandler[WebSocket Handler]
        GameEngine[Game Engine]
        RoomManager[Room Manager]
    end
    
    subgraph Game State
        Players[Players State]
        Orbs[Orbs State]
        Rooms[Rooms State]
    end
    
    Browser --> Canvas
    Browser --> GameClient
    Browser --> AudioEngine
    GameClient <-->|WebSocket| WSHandler
    WSHandler --> NodeServer
    NodeServer --> GameEngine
    NodeServer --> RoomManager
    GameEngine --> Players
    GameEngine --> Orbs
    RoomManager --> Rooms
```

## Project Structure

```
snake-game/
├── server/
│   ├── index.js              # Main server entry point
│   ├── websocket.js          # WebSocket handler
│   ├── game/
│   │   ├── GameEngine.js     # Core game logic
│   │   ├── Snake.js          # Snake entity class
│   │   ├── Orb.js            # Orb entity class
│   │   ├── Room.js           # Room management
│   │   └── Physics.js        # Collision detection
│   └── utils/
│       ├── idGenerator.js    # Room/player ID generation
│       └── constants.js      # Game constants
├── client/
│   ├── index.html            # Main HTML page
│   ├── css/
│   │   └── style.css         # Game styles
│   ├── js/
│   │   ├── main.js           # Client entry point
│   │   ├── Game.js           # Client game controller
│   │   ├── Renderer.js       # Canvas rendering
│   │   ├── Input.js          # Input handling
│   │   ├── Network.js        # WebSocket client
│   │   ├── UI.js             # UI management
│   │   ├── MiniMap.js        # Mini-map renderer
│   │   ├── Chat.js           # Chat system
│   │   └── Audio.js          # Sound effects
│   └── assets/
│       ├── sounds/           # Sound effect files
│       └── images/           # UI images/icons
├── shared/
│   └── constants.js          # Shared constants
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## Core Features

### 1. Room System
- Unique 6-character room codes for private games
- Public matchmaking rooms
- Max 10 players per room for optimal performance
- Room lifecycle management: create, join, leave, destroy

### 2. Snake Mechanics
- Smooth snake movement with bezier interpolation
- Segmented body following head path
- Growth system: collect orbs to add segments
- Boost mechanic: hold space/click to speed up, lose length over time
- Death on collision with other snakes or walls

### 3. Orb System
- Randomly spawning glowing orbs across the map
- Different orb sizes with different point values
- When snake dies, converts to orbs for other players
- Constant orb count maintained per room

### 4. Graphics
- Neon glow effects using Canvas shadows
- Colorful snake skins with gradient effects
- Animated orbs with pulsing glow
- Grid background with subtle animation
- Smooth camera following player

### 5. Networking
- WebSocket for real-time bidirectional communication
- Client-side prediction with server reconciliation
- State interpolation for smooth movement
- Efficient delta updates: only send changes

## Technical Specifications

### Server-Side

#### WebSocket Events (Server -> Client)
| Event | Data | Description |
|-------|------|-------------|
| `room:joined` | roomId, players, orbs | Initial room state |
| `room:playerJoined` | player | New player joined |
| `room:playerLeft` | playerId | Player disconnected |
| `game:state` | players, orbs | Game state update |
| `game:death` | playerId, orbs | Player died |
| `chat:message` | playerId, message | Chat message |
| `leaderboard:update` | rankings | Top players update |

#### WebSocket Events (Client -> Server)
| Event | Data | Description |
|-------|------|-------------|
| `room:create` | nickname, skin | Create new room |
| `room:join` | roomCode, nickname, skin | Join existing room |
| `player:input` | angle, boosting | Player movement input |
| `chat:send` | message | Send chat message |

### Client-Side

#### Game Loop (60 FPS)
```
1. Process Input
2. Send input to server
3. Receive server state
4. Interpolate positions
5. Render frame
6. Update UI
```

#### Rendering Layers
1. Background grid
2. Orbs layer
3. Snake bodies
4. Snake heads
5. Effects layer
6. UI overlay: leaderboard, minimap, chat

### Performance Optimizations

1. **Spatial Partitioning**: Divide map into grid cells for efficient collision detection
2. **View Culling**: Only render entities within viewport
3. **Delta Compression**: Send only changed state values
4. **Object Pooling**: Reuse orb and segment objects
5. **WebSocket Binary**: Use binary protocol for game state
6. **Throttled Updates**: Server sends 20 updates/sec, client interpolates to 60 FPS

## Snake Skins

| Skin Name | Primary Color | Secondary Color | Effect |
|-----------|---------------|-----------------|--------|
| Neon Green | #39FF14 | #00FF00 | Glow |
| Electric Blue | #00FFFF | #0080FF | Pulse |
| Hot Pink | #FF1493 | #FF69B4 | Sparkle |
| Lava Orange | #FF4500 | #FF8C00 | Fire |
| Purple Haze | #9400D3 | #EE82EE | Smoke |
| Golden | #FFD700 | #FFA500 | Shine |
| Ice Blue | #ADD8E6 | #87CEEB | Frost |
| Rainbow | Multi | Multi | Cycle |

## Game Constants

```javascript
const GAME_CONFIG = {
  // Map
  MAP_WIDTH: 4000,
  MAP_HEIGHT: 4000,
  
  // Snake
  INITIAL_LENGTH: 10,
  SEGMENT_SIZE: 20,
  BASE_SPEED: 3,
  BOOST_SPEED: 6,
  BOOST_COST: 0.5,  // segments per second
  TURN_RATE: 0.1,   // radians per frame
  
  // Orbs
  ORB_COUNT: 500,
  ORB_MIN_VALUE: 1,
  ORB_MAX_VALUE: 5,
  ORB_SIZE: 10,
  
  // Network
  TICK_RATE: 20,    // server updates per second
  INTERPOLATION_DELAY: 100, // ms
  
  // Room
  MAX_PLAYERS: 10,
  ROOM_CODE_LENGTH: 6
};
```

## Docker Configuration

```yaml
# docker-compose.yml structure
version: 3.8
services:
  game-server:
    build: .
    ports:
      - 3000:3000
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

## Data Flow Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant G as GameEngine
    
    C->>S: room:join with nickname and skin
    S->>G: createPlayer
    G-->>S: playerData
    S-->>C: room:joined with initial state
    
    loop Game Loop at 20Hz
        C->>S: player:input with angle and boost
        S->>G: processInput
        G->>G: updatePhysics
        G->>G: checkCollisions
        G-->>S: gameState
        S-->>C: game:state
    end
    
    C->>C: interpolate at 60Hz
    C->>C: render frame
```

## Sound Effects List

| Event | Sound | Description |
|-------|-------|-------------|
| Orb collect | `collect.mp3` | Short pleasant chime |
| Boost | `boost.mp3` | Whoosh sound |
| Death | `death.mp3` | Explosion/pop |
| Kill | `kill.mp3` | Victory sound |
| Join | `join.mp3` | Welcome notification |
| Chat | `chat.mp3` | Message notification |

## Implementation Phases

### Phase 1: Core Infrastructure
- Set up Node.js project with Express and Socket.io
- Implement basic WebSocket communication
- Create room management system

### Phase 2: Game Engine
- Implement snake movement and physics
- Create orb spawning and collection
- Add collision detection
- Implement death and respawn mechanics

### Phase 3: Client Rendering
- Set up Canvas with neon effects
- Implement snake rendering with segments
- Add orb rendering with glow effects
- Create smooth camera system

### Phase 4: Features
- Add nickname system
- Implement leaderboard
- Create skin selection
- Add mini-map
- Implement chat system

### Phase 5: Polish
- Add sound effects
- Optimize performance
- Create Docker configuration
- Testing and bug fixes

## Security Considerations

1. **Input Validation**: Validate all client inputs on server
2. **Rate Limiting**: Limit message frequency per player
3. **Room Access**: Validate room codes before joining
4. **Anti-Cheat**: Server-authoritative game state
5. **XSS Prevention**: Sanitize chat messages

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

WebSocket and Canvas API required.
