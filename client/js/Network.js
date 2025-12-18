/**
 * Network Manager - Handles WebSocket communication
 */
class NetworkManager {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.playerId = null;
    this.roomCode = null;
    
    this.callbacks = {
      onConnected: null,
      onDisconnected: null,
      onRoomJoined: null,
      onRoomError: null,
      onPlayerJoined: null,
      onPlayerLeft: null,
      onGameState: null,
      onDeath: null,
      onRespawn: null,
      onChatMessage: null,
      onLeaderboard: null
    };
  }
  
  connect() {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io({
          transports: ['websocket'],
          upgrade: false
        });
        
        this.socket.on('connect', () => {
          console.log('Connected to server');
          this.connected = true;
          this.playerId = this.socket.id;
          if (this.callbacks.onConnected) {
            this.callbacks.onConnected();
          }
          resolve();
        });
        
        this.socket.on('disconnect', () => {
          console.log('Disconnected from server');
          this.connected = false;
          if (this.callbacks.onDisconnected) {
            this.callbacks.onDisconnected();
          }
        });
        
        this.socket.on('connect_error', (error) => {
          console.error('Connection error:', error);
          reject(error);
        });
        
        this.setupEventListeners();
        
      } catch (error) {
        reject(error);
      }
    });
  }
  
  setupEventListeners() {
    // Room events
    this.socket.on(EVENTS.ROOM_JOINED, (data) => {
      this.roomCode = data.roomCode;
      this.playerId = data.playerId;
      if (this.callbacks.onRoomJoined) {
        this.callbacks.onRoomJoined(data);
      }
    });
    
    this.socket.on(EVENTS.ROOM_ERROR, (data) => {
      if (this.callbacks.onRoomError) {
        this.callbacks.onRoomError(data.error);
      }
    });
    
    this.socket.on(EVENTS.ROOM_PLAYER_JOINED, (data) => {
      if (this.callbacks.onPlayerJoined) {
        this.callbacks.onPlayerJoined(data.player);
      }
    });
    
    this.socket.on(EVENTS.ROOM_PLAYER_LEFT, (data) => {
      if (this.callbacks.onPlayerLeft) {
        this.callbacks.onPlayerLeft(data.playerId);
      }
    });
    
    // Game events
    this.socket.on(EVENTS.GAME_STATE, (data) => {
      if (this.callbacks.onGameState) {
        this.callbacks.onGameState(data);
      }
    });
    
    this.socket.on(EVENTS.GAME_DEATH, (data) => {
      if (this.callbacks.onDeath) {
        this.callbacks.onDeath(data);
      }
    });
    
    this.socket.on(EVENTS.GAME_RESPAWN, (data) => {
      if (this.callbacks.onRespawn) {
        this.callbacks.onRespawn(data);
      }
    });
    
    // Chat events
    this.socket.on(EVENTS.CHAT_MESSAGE, (data) => {
      if (this.callbacks.onChatMessage) {
        this.callbacks.onChatMessage(data);
      }
    });
    
    // Leaderboard
    this.socket.on(EVENTS.LEADERBOARD_UPDATE, (data) => {
      if (this.callbacks.onLeaderboard) {
        this.callbacks.onLeaderboard(data.leaderboard);
      }
    });
  }
  
  createRoom(nickname, skinId, isPublic = false) {
    this.socket.emit(EVENTS.ROOM_CREATE, { nickname, skinId, isPublic });
  }
  
  joinRoom(roomCode, nickname, skinId) {
    this.socket.emit(EVENTS.ROOM_JOIN, { roomCode, nickname, skinId });
  }
  
  joinPublicRoom(nickname, skinId) {
    this.socket.emit('room:joinPublic', { nickname, skinId });
  }
  
  sendInput(angle, boosting) {
    if (this.connected) {
      this.socket.emit(EVENTS.PLAYER_INPUT, { angle, boosting });
    }
  }
  
  sendChat(message) {
    if (this.connected && message.trim()) {
      this.socket.emit(EVENTS.CHAT_SEND, { message });
    }
  }
  
  requestRespawn() {
    this.socket.emit(EVENTS.PLAYER_RESPAWN);
  }
  
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
  
  on(event, callback) {
    this.callbacks[event] = callback;
  }
}

// Export for browser
window.NetworkManager = NetworkManager;
