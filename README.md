# 🐍 Slither Arena

A fully-functional multiplayer browser game inspired by slither.io with a fun, dynamic atmosphere. Play with friends in private rooms or join public matches!

![Slither Arena](https://img.shields.io/badge/Game-Multiplayer-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## Features

- 🎮 **Real-time Multiplayer** - Play with up to 10 players per room
- 🔗 **Room System** - Create private rooms with unique codes or join public matches
- 🐍 **Snake Skins** - 8 colorful skins including Rainbow effect
- ⚡ **Boost Mechanic** - Speed up at the cost of length
- 🏆 **Leaderboard** - Real-time ranking of players
- 💬 **In-game Chat** - Communicate with other players
- 🗺️ **Mini-map** - Track players across the arena
- 🔊 **Sound Effects** - Procedurally generated audio
- ✨ **Neon Graphics** - Beautiful glowing visuals

## Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation

```bash
# Clone or download the project
cd "snake game"

# Install dependencies
npm install

# Start the server
npm start

# For development with auto-reload
npm run dev
```

### Play

Open your browser and navigate to:
```
http://localhost:3000
```

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Using Docker directly

```bash
# Build image
docker build -t slither-arena .

# Run container
docker run -d -p 3000:3000 --name slither-arena slither-arena
```

## How to Play

### Controls
- **Mouse** - Move your snake toward the cursor
- **Left Click / Space** - Boost (uses length)
- **Enter** - Open/send chat message
- **Escape** - Close chat

### Gameplay
1. **Collect Orbs** - Eat glowing orbs to grow longer
2. **Avoid Collisions** - Don't hit other snakes or the walls
3. **Use Boost Wisely** - Speed up to catch prey or escape, but it costs length
4. **Defeat Others** - When snakes die, they turn into orbs for you to collect

### Room System
- **Quick Play** - Join a random public room
- **Create Room** - Make a private room with a unique 6-character code
- **Join Room** - Enter a code to join a friend's room

## Snake Skins

| Skin | Colors |
|------|--------|
| Neon Green | 💚 Green glow |
| Electric Blue | 💙 Cyan/Blue |
| Hot Pink | 💗 Pink/Magenta |
| Lava Orange | 🧡 Orange/Red |
| Purple Haze | 💜 Purple/Violet |
| Golden | 💛 Gold/Yellow |
| Ice Blue | 🩵 Light blue |
| Rainbow | 🌈 Color cycling |

## Technical Details

### Architecture
- **Server**: Node.js with Express and Socket.io
- **Client**: Vanilla JavaScript with HTML5 Canvas
- **Protocol**: WebSocket for real-time communication

### Performance
- Server tick rate: 20 Hz
- Client rendering: 60 FPS
- Optimized for 10+ concurrent players per room
- Spatial partitioning for collision detection
- View culling for efficient rendering

### API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /` | Game client |
| `GET /health` | Server health check |
| `GET /api/rooms` | List public rooms |

## Project Structure

```
snake-game/
├── server/
│   ├── index.js          # Server entry point
│   ├── game/
│   │   ├── GameEngine.js # Game coordinator
│   │   ├── Room.js       # Room management
│   │   ├── Snake.js      # Snake entity
│   │   ├── Orb.js        # Orb entity
│   │   └── Physics.js    # Collision detection
│   └── utils/
│       └── idGenerator.js
├── client/
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── main.js       # Entry point
│       ├── Game.js       # Game controller
│       ├── Renderer.js   # Canvas rendering
│       ├── Network.js    # WebSocket client
│       ├── Input.js      # Input handling
│       ├── MiniMap.js    # Mini-map
│       ├── Chat.js       # Chat system
│       ├── UI.js         # UI management
│       └── Audio.js      # Sound effects
├── shared/
│   └── constants.js      # Shared config
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## Configuration

Game settings can be modified in `shared/constants.js`:

```javascript
GAME_CONFIG = {
  MAP_WIDTH: 4000,
  MAP_HEIGHT: 4000,
  INITIAL_LENGTH: 10,
  BASE_SPEED: 3,
  BOOST_SPEED: 6,
  MAX_PLAYERS: 10,
  // ... more settings
}
```

## License

MIT License - feel free to use and modify!

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

---

Made with 💚 and lots of 🐍
