const { GAME_CONFIG } = require('../../shared/constants');
const { generateOrbId } = require('../utils/idGenerator');

class Orb {
  constructor(x, y, value = null) {
    this.id = generateOrbId();
    this.x = x;
    this.y = y;
    this.value = value || Math.floor(
      Math.random() * (GAME_CONFIG.ORB_MAX_VALUE - GAME_CONFIG.ORB_MIN_VALUE + 1)
    ) + GAME_CONFIG.ORB_MIN_VALUE;
    this.size = GAME_CONFIG.ORB_BASE_SIZE + (this.value * 2);
    this.color = this.generateColor();
    this.pulsePhase = Math.random() * Math.PI * 2;
  }
  
  generateColor() {
    const colors = [
      '#FF6B6B', // Red
      '#4ECDC4', // Teal
      '#45B7D1', // Blue
      '#96CEB4', // Green
      '#FFEAA7', // Yellow
      '#DDA0DD', // Plum
      '#98D8C8', // Mint
      '#F7DC6F', // Gold
      '#BB8FCE', // Purple
      '#85C1E9'  // Light Blue
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
  
  getState() {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      value: this.value,
      size: this.size,
      color: this.color
    };
  }
  
  static createRandom() {
    const x = Math.random() * GAME_CONFIG.MAP_WIDTH;
    const y = Math.random() * GAME_CONFIG.MAP_HEIGHT;
    return new Orb(x, y);
  }
  
  static createFromSnake(segment, value = 1) {
    return new Orb(segment.x, segment.y, value);
  }
}

module.exports = Orb;
