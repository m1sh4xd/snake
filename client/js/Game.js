/**
 * Game Controller - Main game logic coordinator
 */
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.minimapCanvas = document.getElementById('minimap');
    
    // Managers
    this.network = new NetworkManager();
    this.renderer = new Renderer(this.canvas);
    this.input = new InputManager(this.canvas);
    this.minimap = new MiniMap(this.minimapCanvas);
    this.chat = new ChatManager();
    this.audio = new AudioManager();
    this.ui = new UIManager();
    
    // Game state
    this.gameState = null;
    this.playerId = null;
    this.isPlaying = false;
    this.lastScoreCheck = 0;
    
    // Performance tracking
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.fps = 60;
    
    this.setupNetworkCallbacks();
    this.setupInputCallbacks();
    this.setupUICallbacks();
  }
  
  setupNetworkCallbacks() {
    this.network.on('onConnected', () => {
      console.log('Connected to game server');
    });
    
    this.network.on('onDisconnected', () => {
      console.log('Disconnected from server');
      this.isPlaying = false;
      this.ui.showScreen('menu');
      this.ui.showError('Disconnected from server');
    });
    
    this.network.on('onRoomJoined', (data) => {
      console.log('Joined room:', data.roomCode);
      this.playerId = data.playerId;
      this.ui.setRoomCode(data.roomCode);
      this.ui.showScreen('game');
      this.ui.hideDeathScreen();
      
      // Initialize game state
      this.gameState = {
        players: data.players,
        orbs: data.orbs
      };
      
      // Load chat history
      if (data.chatHistory) {
        this.chat.loadHistory(data.chatHistory);
      }
      
      // Center camera on player
      const myPlayer = data.players[this.playerId];
      if (myPlayer) {
        this.renderer.setCamera(myPlayer.x, myPlayer.y);
        this.renderer.cameraX = myPlayer.x - this.canvas.width / 2;
        this.renderer.cameraY = myPlayer.y - this.canvas.height / 2;
      }
      
      this.isPlaying = true;
      this.audio.playJoin();
      this.chat.addSystemMessage('Welcome to Slither Arena!');
    });
    
    this.network.on('onRoomError', (error) => {
      console.error('Room error:', error);
      this.ui.showScreen('menu');
      this.ui.showError(error);
    });
    
    this.network.on('onPlayerJoined', (player) => {
      console.log('Player joined:', player.nickname);
      this.chat.addSystemMessage(`${player.nickname} joined the game`);
      this.audio.playJoin();
    });
    
    this.network.on('onPlayerLeft', (playerId) => {
      if (this.gameState && this.gameState.players[playerId]) {
        const nickname = this.gameState.players[playerId].nickname;
        this.chat.addSystemMessage(`${nickname} left the game`);
        delete this.gameState.players[playerId];
      }
    });
    
    this.network.on('onGameState', (data) => {
      if (!this.isPlaying) return;
      
      // Track orb collection for sound
      const myPlayer = data.players[this.playerId];
      const prevPlayer = this.gameState?.players[this.playerId];
      
      if (myPlayer && prevPlayer && myPlayer.score > prevPlayer.score) {
        this.audio.playCollect();
      }
      
      // Update game state
      this.gameState = {
        players: data.players,
        orbs: data.orbs
      };
      
      // Update camera to follow player
      if (myPlayer && myPlayer.alive) {
        this.renderer.setCamera(myPlayer.x, myPlayer.y);
        this.ui.updateScore(myPlayer.score);
      }
    });
    
    this.network.on('onDeath', (data) => {
      console.log('Player died:', data);
      this.audio.playDeath();
      
      if (data.playerId === this.playerId) {
        this.ui.showDeathScreen(data.killedBy, data.score, data.reason);
      } else if (data.killedBy === this.gameState?.players[this.playerId]?.nickname) {
        // We killed someone
        this.audio.playKill();
      }
    });
    
    this.network.on('onRespawn', (data) => {
      console.log('Respawned:', data);
      this.ui.hideDeathScreen();
      
      if (this.gameState && data.player) {
        this.gameState.players[data.player.id] = data.player;
        this.renderer.setCamera(data.player.x, data.player.y);
      }
    });
    
    this.network.on('onChatMessage', (data) => {
      this.chat.addMessage(data);
      if (data.playerId !== this.playerId) {
        this.audio.playChat();
      }
    });
    
    this.network.on('onLeaderboard', (leaderboard) => {
      this.ui.updateLeaderboard(leaderboard, this.playerId);
    });
  }
  
  setupInputCallbacks() {
    this.input.on('onBoostStart', () => {
      if (this.isPlaying) {
        this.audio.playBoost();
      }
    });
    
    this.input.on('onChatSubmit', (message) => {
      this.network.sendChat(message);
    });
  }
  
  setupUICallbacks() {
    // Quick Play button
    document.getElementById('btn-play').addEventListener('click', () => {
      this.quickPlay();
    });
    
    // Create Room button
    document.getElementById('btn-create').addEventListener('click', () => {
      this.createRoom();
    });
    
    // Join Room button
    document.getElementById('btn-join').addEventListener('click', () => {
      this.ui.showJoinForm(true);
    });
    
    // Join Confirm button
    document.getElementById('btn-join-confirm').addEventListener('click', () => {
      this.joinRoom();
    });
    
    // Room code input enter key
    document.getElementById('room-code').addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        this.joinRoom();
      }
    });
    
    // Copy room code button
    document.getElementById('btn-copy-code').addEventListener('click', () => {
      this.ui.copyRoomCode();
    });
    
    // Respawn button
    document.getElementById('btn-respawn').addEventListener('click', () => {
      this.network.requestRespawn();
    });
    
    // Quit button
    document.getElementById('btn-quit').addEventListener('click', () => {
      this.quitGame();
    });
    
    // Error modal close
    document.getElementById('btn-error-close').addEventListener('click', () => {
      this.ui.hideError();
    });
    
    // Enable audio on first interaction
    document.addEventListener('click', () => {
      this.audio.resume();
    }, { once: true });
  }
  
  async connect() {
    this.ui.showScreen('loading');
    
    try {
      await this.network.connect();
      this.ui.showScreen('menu');
    } catch (error) {
      console.error('Failed to connect:', error);
      this.ui.showScreen('menu');
      this.ui.showError('Failed to connect to server. Please try again.');
    }
  }
  
  quickPlay() {
    const nickname = this.ui.getNickname();
    const skinId = this.ui.getSelectedSkin();
    
    if (!nickname) {
      this.ui.showError('Please enter a nickname');
      return;
    }
    
    this.ui.saveNickname(nickname);
    this.ui.showScreen('loading');
    this.network.joinPublicRoom(nickname, skinId);
  }
  
  createRoom() {
    const nickname = this.ui.getNickname();
    const skinId = this.ui.getSelectedSkin();
    
    if (!nickname) {
      this.ui.showError('Please enter a nickname');
      return;
    }
    
    this.ui.saveNickname(nickname);
    this.ui.showScreen('loading');
    this.network.createRoom(nickname, skinId, false);
  }
  
  joinRoom() {
    const nickname = this.ui.getNickname();
    const skinId = this.ui.getSelectedSkin();
    const roomCode = this.ui.getRoomCode();
    
    if (!nickname) {
      this.ui.showError('Please enter a nickname');
      return;
    }
    
    if (!roomCode || roomCode.length !== 6) {
      this.ui.showError('Please enter a valid 6-character room code');
      return;
    }
    
    this.ui.saveNickname(nickname);
    this.ui.showScreen('loading');
    this.network.joinRoom(roomCode, nickname, skinId);
  }
  
  quitGame() {
    this.isPlaying = false;
    this.network.disconnect();
    this.ui.hideDeathScreen();
    this.ui.showScreen('menu');
    this.chat.clear();
    this.gameState = null;
  }
  
  update(deltaTime) {
    if (!this.isPlaying) return;
    
    // Update renderer animations
    this.renderer.update(deltaTime);
    
    // Calculate angle from mouse to center (player position)
    const myPlayer = this.gameState?.players[this.playerId];
    if (myPlayer && myPlayer.alive) {
      const angle = this.input.calculateAngle(
        myPlayer.x, myPlayer.y,
        this.renderer.cameraX, this.renderer.cameraY
      );
      
      const input = this.input.getInput();
      this.network.sendInput(angle, input.boosting);
    }
  }
  
  render() {
    this.renderer.render(this.gameState, this.playerId);
    this.minimap.render(this.gameState, this.playerId);
  }
  
  gameLoop(timestamp) {
    // Calculate delta time
    const deltaTime = (timestamp - this.lastFrameTime) / 1000;
    this.lastFrameTime = timestamp;
    
    // Update FPS counter
    this.frameCount++;
    if (this.frameCount >= 60) {
      this.fps = Math.round(1 / deltaTime);
      this.frameCount = 0;
    }
    
    // Update and render
    this.update(deltaTime);
    this.render();
    
    // Continue loop
    requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  start() {
    this.connect();
    this.gameLoop(performance.now());
  }
}

// Export for browser
window.Game = Game;
