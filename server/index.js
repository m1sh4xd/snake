const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { EVENTS } = require('../shared/constants');
const GameEngine = require('./game/GameEngine');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, '../client')));

// Serve shared constants
app.get('/shared/constants.js', (req, res) => {
  res.sendFile(path.join(__dirname, '../shared/constants.js'));
});

// Health check endpoint
app.get('/health', (req, res) => {
  const stats = gameEngine.getStats();
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    ...stats
  });
});

// API endpoint for room list
app.get('/api/rooms', (req, res) => {
  res.json(gameEngine.getRoomList());
});

// Initialize game engine
const gameEngine = new GameEngine(io);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  
  // Create a new room
  socket.on(EVENTS.ROOM_CREATE, (data) => {
    const { nickname, skinId, isPublic } = data;
    if (!nickname || nickname.trim().length === 0) {
      socket.emit(EVENTS.ROOM_ERROR, { error: 'Nickname is required' });
      return;
    }
    gameEngine.createRoom(socket, nickname.trim().substring(0, 20), skinId, isPublic);
  });
  
  // Join existing room
  socket.on(EVENTS.ROOM_JOIN, (data) => {
    const { roomCode, nickname, skinId } = data;
    if (!nickname || nickname.trim().length === 0) {
      socket.emit(EVENTS.ROOM_ERROR, { error: 'Nickname is required' });
      return;
    }
    if (!roomCode || roomCode.trim().length === 0) {
      socket.emit(EVENTS.ROOM_ERROR, { error: 'Room code is required' });
      return;
    }
    gameEngine.joinRoom(socket, roomCode.trim().toUpperCase(), nickname.trim().substring(0, 20), skinId);
  });
  
  // Join public matchmaking
  socket.on('room:joinPublic', (data) => {
    const { nickname, skinId } = data;
    if (!nickname || nickname.trim().length === 0) {
      socket.emit(EVENTS.ROOM_ERROR, { error: 'Nickname is required' });
      return;
    }
    gameEngine.joinPublicRoom(socket, nickname.trim().substring(0, 20), skinId);
  });
  
  // Get room list
  socket.on(EVENTS.ROOM_LIST, () => {
    socket.emit(EVENTS.ROOM_LIST, gameEngine.getRoomList());
  });
  
  // Player input
  socket.on(EVENTS.PLAYER_INPUT, (data) => {
    const { angle, boosting } = data;
    if (typeof angle === 'number' && !isNaN(angle)) {
      gameEngine.handleInput(socket, angle, !!boosting);
    }
  });
  
  // Chat message
  socket.on(EVENTS.CHAT_SEND, (data) => {
    const { message } = data;
    if (message && message.trim().length > 0) {
      gameEngine.handleChat(socket, message.trim());
    }
  });
  
  // Player respawn
  socket.on(EVENTS.PLAYER_RESPAWN, () => {
    gameEngine.handleRespawn(socket);
  });
  
  // Disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    gameEngine.leaveRoom(socket);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║   🐍 Slither Game Server Started 🐍   ║
  ╠═══════════════════════════════════════╣
  ║   Port: ${PORT}                           ║
  ║   URL: http://localhost:${PORT}           ║
  ╚═══════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
