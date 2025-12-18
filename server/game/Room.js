const { GAME_CONFIG, EVENTS } = require('../../shared/constants');
const { generateRoomCode } = require('../utils/idGenerator');
const Snake = require('./Snake');
const Orb = require('./Orb');
const Physics = require('./Physics');

class Room {
  constructor(io, isPublic = false) {
    this.io = io;
    this.code = generateRoomCode();
    this.isPublic = isPublic;
    this.players = new Map(); // playerId -> { socket, snake }
    this.orbs = new Map();
    this.chatHistory = [];
    this.maxChatHistory = 50;
    
    // Game loop
    this.lastUpdate = Date.now();
    this.gameLoop = null;
    
    // Initialize orbs
    this.initOrbs();
    
    // Start game loop
    this.startGameLoop();
  }
  
  initOrbs() {
    for (let i = 0; i < GAME_CONFIG.ORB_COUNT; i++) {
      const orb = Orb.createRandom();
      this.orbs.set(orb.id, orb);
    }
  }
  
  startGameLoop() {
    const tickInterval = 1000 / GAME_CONFIG.TICK_RATE;
    this.gameLoop = setInterval(() => this.update(), tickInterval);
  }
  
  stopGameLoop() {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }
  
  addPlayer(socket, nickname, skinId) {
    if (this.players.size >= GAME_CONFIG.MAX_PLAYERS) {
      return { success: false, error: 'Room is full' };
    }
    
    const existingSnakes = Array.from(this.players.values()).map(p => p.snake);
    const spawnPos = Physics.findSafeSpawnPosition(existingSnakes);
    
    const snake = new Snake(socket.id, nickname, skinId, spawnPos.x, spawnPos.y);
    
    this.players.set(socket.id, {
      socket,
      snake
    });
    
    socket.join(this.code);
    
    // Notify other players
    socket.to(this.code).emit(EVENTS.ROOM_PLAYER_JOINED, {
      player: snake.getState()
    });
    
    // Send current state to new player
    return {
      success: true,
      roomCode: this.code,
      playerId: socket.id,
      players: this.getPlayersState(),
      orbs: this.getOrbsState(),
      chatHistory: this.chatHistory.slice(-20)
    };
  }
  
  removePlayer(playerId) {
    const player = this.players.get(playerId);
    if (!player) return;
    
    // Convert dead snake to orbs
    if (player.snake.alive) {
      this.convertSnakeToOrbs(player.snake);
    }
    
    player.socket.leave(this.code);
    this.players.delete(playerId);
    
    // Notify other players
    this.io.to(this.code).emit(EVENTS.ROOM_PLAYER_LEFT, {
      playerId
    });
    
    return this.players.size;
  }
  
  handleInput(playerId, angle, boosting) {
    const player = this.players.get(playerId);
    if (!player || !player.snake.alive) return;
    
    player.snake.setInput(angle, boosting);
  }
  
  handleChat(playerId, message) {
    const player = this.players.get(playerId);
    if (!player) return;
    
    // Sanitize message
    const sanitizedMessage = message
      .substring(0, 200)
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    
    const chatMessage = {
      playerId,
      nickname: player.snake.nickname,
      message: sanitizedMessage,
      timestamp: Date.now()
    };
    
    this.chatHistory.push(chatMessage);
    if (this.chatHistory.length > this.maxChatHistory) {
      this.chatHistory.shift();
    }
    
    this.io.to(this.code).emit(EVENTS.CHAT_MESSAGE, chatMessage);
  }
  
  respawnPlayer(playerId) {
    const player = this.players.get(playerId);
    if (!player) return;
    
    const existingSnakes = Array.from(this.players.values())
      .filter(p => p.snake.alive)
      .map(p => p.snake);
    
    const spawnPos = Physics.findSafeSpawnPosition(existingSnakes);
    player.snake.respawn(spawnPos.x, spawnPos.y);
    
    player.socket.emit(EVENTS.GAME_RESPAWN, {
      player: player.snake.getState()
    });
  }
  
  update() {
    const now = Date.now();
    const deltaTime = (now - this.lastUpdate) / 1000;
    this.lastUpdate = now;
    
    const snakes = Array.from(this.players.values()).map(p => p.snake);
    const deaths = [];
    
    // Update all snakes
    for (const snake of snakes) {
      if (snake.alive) {
        snake.update(deltaTime);
      }
    }
    
    // Check collisions
    for (const snake of snakes) {
      if (!snake.alive) continue;
      
      // Check orb collisions
      for (const [orbId, orb] of this.orbs) {
        if (Physics.checkOrbCollision(snake, orb)) {
          snake.grow(orb.value);
          this.orbs.delete(orbId);
          this.spawnOrb();
        }
      }
      
      // Check wall collision
      if (Physics.checkWallCollision(snake)) {
        deaths.push({ snake, killer: null, reason: 'wall' });
        continue;
      }
      
      // Check collision with other snakes
      for (const otherSnake of snakes) {
        if (snake.id === otherSnake.id) continue;
        if (!otherSnake.alive) continue;
        
        // Check head-on collision
        if (Physics.checkHeadOnCollision(snake, otherSnake)) {
          // Both die in head-on collision, bigger snake gets credit
          if (snake.segments.length > otherSnake.segments.length) {
            deaths.push({ snake: otherSnake, killer: snake, reason: 'headon' });
          } else if (otherSnake.segments.length > snake.segments.length) {
            deaths.push({ snake, killer: otherSnake, reason: 'headon' });
          } else {
            // Same size, both die
            deaths.push({ snake, killer: null, reason: 'headon' });
            deaths.push({ snake: otherSnake, killer: null, reason: 'headon' });
          }
        }
        
        // Check if this snake hit other snake's body
        if (Physics.checkSnakeCollision(snake, otherSnake)) {
          deaths.push({ snake, killer: otherSnake, reason: 'collision' });
        }
      }
    }
    
    // Process deaths
    const processedDeaths = new Set();
    for (const death of deaths) {
      if (processedDeaths.has(death.snake.id)) continue;
      processedDeaths.add(death.snake.id);
      
      const orbs = this.convertSnakeToOrbs(death.snake);
      death.snake.die();
      
      if (death.killer) {
        death.killer.kills++;
      }
      
      const player = this.players.get(death.snake.id);
      if (player) {
        player.socket.emit(EVENTS.GAME_DEATH, {
          playerId: death.snake.id,
          killedBy: death.killer ? death.killer.nickname : null,
          reason: death.reason,
          score: death.snake.score
        });
      }
    }
    
    // Send game state to all players
    this.broadcastState();
    
    // Send leaderboard
    this.broadcastLeaderboard();
  }
  
  convertSnakeToOrbs(snake) {
    const newOrbs = [];
    
    // Convert some segments to orbs
    for (let i = 0; i < snake.segments.length; i += 3) {
      const segment = snake.segments[i];
      const orb = Orb.createFromSnake(segment, Math.ceil(snake.score / snake.segments.length) || 1);
      this.orbs.set(orb.id, orb);
      newOrbs.push(orb);
    }
    
    return newOrbs;
  }
  
  spawnOrb() {
    const orb = Orb.createRandom();
    this.orbs.set(orb.id, orb);
  }
  
  broadcastState() {
    const state = {
      players: this.getPlayersState(),
      orbs: this.getOrbsState(),
      timestamp: Date.now()
    };
    
    this.io.to(this.code).emit(EVENTS.GAME_STATE, state);
  }
  
  broadcastLeaderboard() {
    const leaderboard = Array.from(this.players.values())
      .map(p => ({
        id: p.snake.id,
        nickname: p.snake.nickname,
        score: p.snake.score,
        kills: p.snake.kills,
        alive: p.snake.alive
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    
    this.io.to(this.code).emit(EVENTS.LEADERBOARD_UPDATE, { leaderboard });
  }
  
  getPlayersState() {
    const players = {};
    for (const [id, player] of this.players) {
      players[id] = player.snake.getState();
    }
    return players;
  }
  
  getOrbsState() {
    const orbs = [];
    for (const orb of this.orbs.values()) {
      orbs.push(orb.getState());
    }
    return orbs;
  }
  
  getPlayerCount() {
    return this.players.size;
  }
  
  isEmpty() {
    return this.players.size === 0;
  }
  
  destroy() {
    this.stopGameLoop();
    this.players.clear();
    this.orbs.clear();
  }
}

module.exports = Room;
