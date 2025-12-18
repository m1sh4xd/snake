// Shared constants between server and client

const GAME_CONFIG = {
  // Map dimensions
  MAP_WIDTH: 4000,
  MAP_HEIGHT: 4000,
  
  // Snake settings
  INITIAL_LENGTH: 10,
  SEGMENT_SIZE: 20,
  SEGMENT_SPACING: 5,
  BASE_SPEED: 3,
  BOOST_SPEED: 6,
  BOOST_COST: 0.5,  // segments lost per second while boosting
  TURN_RATE: 0.15,  // radians per frame
  
  // Orb settings
  ORB_COUNT: 500,
  ORB_MIN_VALUE: 1,
  ORB_MAX_VALUE: 5,
  ORB_BASE_SIZE: 8,
  
  // Network settings
  TICK_RATE: 20,    // server updates per second
  INTERPOLATION_DELAY: 100, // ms
  
  // Room settings
  MAX_PLAYERS: 10,
  ROOM_CODE_LENGTH: 6,
  
  // Collision
  SAFE_SPAWN_DISTANCE: 200,
  HEAD_COLLISION_RADIUS: 15,
};

const SNAKE_SKINS = [
  {
    id: 'neon-green',
    name: 'Neon Green',
    primary: '#39FF14',
    secondary: '#00FF00',
    glow: '#39FF14'
  },
  {
    id: 'electric-blue',
    name: 'Electric Blue',
    primary: '#00FFFF',
    secondary: '#0080FF',
    glow: '#00FFFF'
  },
  {
    id: 'hot-pink',
    name: 'Hot Pink',
    primary: '#FF1493',
    secondary: '#FF69B4',
    glow: '#FF1493'
  },
  {
    id: 'lava-orange',
    name: 'Lava Orange',
    primary: '#FF4500',
    secondary: '#FF8C00',
    glow: '#FF4500'
  },
  {
    id: 'purple-haze',
    name: 'Purple Haze',
    primary: '#9400D3',
    secondary: '#EE82EE',
    glow: '#9400D3'
  },
  {
    id: 'golden',
    name: 'Golden',
    primary: '#FFD700',
    secondary: '#FFA500',
    glow: '#FFD700'
  },
  {
    id: 'ice-blue',
    name: 'Ice Blue',
    primary: '#ADD8E6',
    secondary: '#87CEEB',
    glow: '#ADD8E6'
  },
  {
    id: 'rainbow',
    name: 'Rainbow',
    primary: '#FF0000',
    secondary: '#FF0000',
    glow: '#FFFFFF',
    rainbow: true
  }
];

const EVENTS = {
  // Room events
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_JOINED: 'room:joined',
  ROOM_LEFT: 'room:left',
  ROOM_PLAYER_JOINED: 'room:playerJoined',
  ROOM_PLAYER_LEFT: 'room:playerLeft',
  ROOM_ERROR: 'room:error',
  ROOM_LIST: 'room:list',
  
  // Game events
  GAME_STATE: 'game:state',
  GAME_DEATH: 'game:death',
  GAME_RESPAWN: 'game:respawn',
  
  // Player events
  PLAYER_INPUT: 'player:input',
  PLAYER_RESPAWN: 'player:respawn',
  
  // Chat events
  CHAT_SEND: 'chat:send',
  CHAT_MESSAGE: 'chat:message',
  
  // Leaderboard
  LEADERBOARD_UPDATE: 'leaderboard:update'
};

// For Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GAME_CONFIG, SNAKE_SKINS, EVENTS };
}
