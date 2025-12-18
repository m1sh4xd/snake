/**
 * MiniMap - Renders a small overview of the game map
 */
class MiniMap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mapWidth = GAME_CONFIG.MAP_WIDTH;
    this.mapHeight = GAME_CONFIG.MAP_HEIGHT;
    
    // Mini map dimensions
    this.width = 150;
    this.height = 150;
    
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    
    this.scale = this.width / this.mapWidth;
  }
  
  render(gameState, myId) {
    // Clear
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Draw border
    this.ctx.strokeStyle = '#00ffff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(0, 0, this.width, this.height);
    
    if (!gameState) return;
    
    // Draw orbs as small dots
    this.ctx.fillStyle = 'rgba(255, 255, 100, 0.5)';
    for (const orb of gameState.orbs) {
      const x = orb.x * this.scale;
      const y = orb.y * this.scale;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 1, 0, Math.PI * 2);
      this.ctx.fill();
    }
    
    // Draw other players
    for (const playerId in gameState.players) {
      const player = gameState.players[playerId];
      if (!player.alive) continue;
      
      const isMe = playerId === myId;
      const x = player.x * this.scale;
      const y = player.y * this.scale;
      
      // Draw snake position
      if (isMe) {
        // Player is a bright dot with glow
        this.ctx.shadowColor = '#00ff00';
        this.ctx.shadowBlur = 5;
        this.ctx.fillStyle = '#00ff00';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
        
        // Draw view cone/direction
        this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(
          x + Math.cos(player.angle) * 10,
          y + Math.sin(player.angle) * 10
        );
        this.ctx.stroke();
      } else {
        // Other players are red dots
        this.ctx.fillStyle = '#ff3366';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 3, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
    
    // Draw viewport rectangle
    const myPlayer = gameState.players[myId];
    if (myPlayer) {
      const viewWidth = window.innerWidth * this.scale;
      const viewHeight = window.innerHeight * this.scale;
      const viewX = (myPlayer.x - window.innerWidth / 2) * this.scale;
      const viewY = (myPlayer.y - window.innerHeight / 2) * this.scale;
      
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(viewX, viewY, viewWidth, viewHeight);
    }
  }
}

// Export for browser
window.MiniMap = MiniMap;
