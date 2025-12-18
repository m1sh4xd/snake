const { EVENTS } = require('../../shared/constants');
const Room = require('./Room');

class GameEngine {
  constructor(io) {
    this.io = io;
    this.rooms = new Map(); // roomCode -> Room
    
    // Cleanup empty rooms periodically
    setInterval(() => this.cleanupEmptyRooms(), 60000);
  }
  
  createRoom(socket, nickname, skinId, isPublic = false) {
    const room = new Room(this.io, isPublic);
    this.rooms.set(room.code, room);
    
    const result = room.addPlayer(socket, nickname, skinId);
    
    if (result.success) {
      console.log(`Room ${room.code} created by ${nickname}`);
      socket.emit(EVENTS.ROOM_JOINED, result);
    } else {
      socket.emit(EVENTS.ROOM_ERROR, { error: result.error });
    }
    
    return room.code;
  }
  
  joinRoom(socket, roomCode, nickname, skinId) {
    const room = this.rooms.get(roomCode.toUpperCase());
    
    if (!room) {
      socket.emit(EVENTS.ROOM_ERROR, { error: 'Room not found' });
      return false;
    }
    
    const result = room.addPlayer(socket, nickname, skinId);
    
    if (result.success) {
      console.log(`${nickname} joined room ${roomCode}`);
      socket.emit(EVENTS.ROOM_JOINED, result);
      return true;
    } else {
      socket.emit(EVENTS.ROOM_ERROR, { error: result.error });
      return false;
    }
  }
  
  joinPublicRoom(socket, nickname, skinId) {
    // Find a public room with space
    for (const [code, room] of this.rooms) {
      if (room.isPublic && room.getPlayerCount() < 10) {
        return this.joinRoom(socket, code, nickname, skinId);
      }
    }
    
    // No available public room, create one
    return this.createRoom(socket, nickname, skinId, true);
  }
  
  leaveRoom(socket) {
    for (const [code, room] of this.rooms) {
      if (room.players.has(socket.id)) {
        const remainingPlayers = room.removePlayer(socket.id);
        console.log(`Player left room ${code}. Remaining: ${remainingPlayers}`);
        
        if (remainingPlayers === 0) {
          this.destroyRoom(code);
        }
        return;
      }
    }
  }
  
  handleInput(socket, angle, boosting) {
    for (const room of this.rooms.values()) {
      if (room.players.has(socket.id)) {
        room.handleInput(socket.id, angle, boosting);
        return;
      }
    }
  }
  
  handleChat(socket, message) {
    for (const room of this.rooms.values()) {
      if (room.players.has(socket.id)) {
        room.handleChat(socket.id, message);
        return;
      }
    }
  }
  
  handleRespawn(socket) {
    for (const room of this.rooms.values()) {
      if (room.players.has(socket.id)) {
        room.respawnPlayer(socket.id);
        return;
      }
    }
  }
  
  getRoomList() {
    const roomList = [];
    for (const [code, room] of this.rooms) {
      if (room.isPublic) {
        roomList.push({
          code,
          players: room.getPlayerCount(),
          maxPlayers: 10
        });
      }
    }
    return roomList;
  }
  
  destroyRoom(code) {
    const room = this.rooms.get(code);
    if (room) {
      room.destroy();
      this.rooms.delete(code);
      console.log(`Room ${code} destroyed`);
    }
  }
  
  cleanupEmptyRooms() {
    for (const [code, room] of this.rooms) {
      if (room.isEmpty()) {
        this.destroyRoom(code);
      }
    }
  }
  
  getStats() {
    let totalPlayers = 0;
    for (const room of this.rooms.values()) {
      totalPlayers += room.getPlayerCount();
    }
    
    return {
      rooms: this.rooms.size,
      players: totalPlayers
    };
  }
}

module.exports = GameEngine;
