/**
 * Renderer - Handles Canvas rendering with neon graphics
 */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Camera
    this.cameraX = 0;
    this.cameraY = 0;
    this.targetCameraX = 0;
    this.targetCameraY = 0;
    this.cameraSmoothing = 0.1;
    
    // Animation
    this.time = 0;
    this.gridOffset = 0;
    
    // Rainbow color cycle
    this.rainbowHue = 0;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  setCamera(x, y) {
    this.targetCameraX = x - this.canvas.width / 2;
    this.targetCameraY = y - this.canvas.height / 2;
  }
  
  updateCamera() {
    this.cameraX += (this.targetCameraX - this.cameraX) * this.cameraSmoothing;
    this.cameraY += (this.targetCameraY - this.cameraY) * this.cameraSmoothing;
  }
  
  clear() {
    // Dark gradient background
    const gradient = this.ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width
    );
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#0a0a1a');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
  
  drawGrid() {
    const gridSize = 50;
    const offsetX = -this.cameraX % gridSize;
    const offsetY = -this.cameraY % gridSize;
    
    this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    this.ctx.lineWidth = 1;
    
    // Vertical lines
    for (let x = offsetX; x < this.canvas.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = offsetY; y < this.canvas.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }
  
  drawBoundary() {
    const mapWidth = GAME_CONFIG.MAP_WIDTH;
    const mapHeight = GAME_CONFIG.MAP_HEIGHT;
    
    // Convert to screen coordinates
    const left = -this.cameraX;
    const top = -this.cameraY;
    const right = mapWidth - this.cameraX;
    const bottom = mapHeight - this.cameraY;
    
    // Draw pulsing boundary
    const pulse = Math.sin(this.time * 3) * 0.3 + 0.7;
    
    this.ctx.strokeStyle = `rgba(255, 0, 100, ${pulse})`;
    this.ctx.lineWidth = 5;
    this.ctx.shadowColor = '#ff0064';
    this.ctx.shadowBlur = 20;
    
    this.ctx.strokeRect(left, top, mapWidth, mapHeight);
    
    this.ctx.shadowBlur = 0;
    
    // Draw danger zone (red gradient at edges)
    const dangerZone = 100;
    
    // Left edge
    if (left > -dangerZone) {
      const gradient = this.ctx.createLinearGradient(left, 0, left + dangerZone, 0);
      gradient.addColorStop(0, 'rgba(255, 0, 50, 0.3)');
      gradient.addColorStop(1, 'transparent');
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(left, top, dangerZone, mapHeight);
    }
    
    // Right edge
    if (right < this.canvas.width + dangerZone) {
      const gradient = this.ctx.createLinearGradient(right - dangerZone, 0, right, 0);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, 'rgba(255, 0, 50, 0.3)');
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(right - dangerZone, top, dangerZone, mapHeight);
    }
    
    // Top edge
    if (top > -dangerZone) {
      const gradient = this.ctx.createLinearGradient(0, top, 0, top + dangerZone);
      gradient.addColorStop(0, 'rgba(255, 0, 50, 0.3)');
      gradient.addColorStop(1, 'transparent');
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(left, top, mapWidth, dangerZone);
    }
    
    // Bottom edge
    if (bottom < this.canvas.height + dangerZone) {
      const gradient = this.ctx.createLinearGradient(0, bottom - dangerZone, 0, bottom);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, 'rgba(255, 0, 50, 0.3)');
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(left, bottom - dangerZone, mapWidth, dangerZone);
    }
  }
  
  drawOrbs(orbs) {
    for (const orb of orbs) {
      this.drawOrb(orb);
    }
  }
  
  drawOrb(orb) {
    const screenX = orb.x - this.cameraX;
    const screenY = orb.y - this.cameraY;
    
    // Culling - don't draw if off screen
    if (screenX < -50 || screenX > this.canvas.width + 50 ||
        screenY < -50 || screenY > this.canvas.height + 50) {
      return;
    }
    
    const pulse = Math.sin(this.time * 5 + orb.x + orb.y) * 0.3 + 1;
    const size = orb.size * pulse;
    
    // Outer glow
    this.ctx.beginPath();
    this.ctx.arc(screenX, screenY, size * 2, 0, Math.PI * 2);
    const gradient = this.ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, size * 2);
    gradient.addColorStop(0, orb.color + '80');
    gradient.addColorStop(1, 'transparent');
    this.ctx.fillStyle = gradient;
    this.ctx.fill();
    
    // Inner orb
    this.ctx.beginPath();
    this.ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
    this.ctx.fillStyle = orb.color;
    this.ctx.shadowColor = orb.color;
    this.ctx.shadowBlur = 15;
    this.ctx.fill();
    
    // Highlight
    this.ctx.beginPath();
    this.ctx.arc(screenX - size * 0.3, screenY - size * 0.3, size * 0.3, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    this.ctx.fill();
    
    this.ctx.shadowBlur = 0;
  }
  
  drawSnakes(players, myId) {
    // Draw other snakes first, then player on top
    const sortedPlayers = Object.values(players).sort((a, b) => {
      if (a.id === myId) return 1;
      if (b.id === myId) return -1;
      return 0;
    });
    
    for (const player of sortedPlayers) {
      if (player.alive) {
        this.drawSnake(player, player.id === myId);
      }
    }
  }
  
  drawSnake(snake, isPlayer) {
    if (!snake.segments || snake.segments.length === 0) return;
    
    const skin = SNAKE_SKINS.find(s => s.id === snake.skinId) || SNAKE_SKINS[0];
    const segmentSize = GAME_CONFIG.SEGMENT_SIZE;
    
    // Draw body segments (from tail to head)
    for (let i = snake.segments.length - 1; i >= 0; i--) {
      const segment = snake.segments[i];
      const screenX = segment.x - this.cameraX;
      const screenY = segment.y - this.cameraY;
      
      // Culling
      if (screenX < -segmentSize * 2 || screenX > this.canvas.width + segmentSize * 2 ||
          screenY < -segmentSize * 2 || screenY > this.canvas.height + segmentSize * 2) {
        continue;
      }
      
      const ratio = i / snake.segments.length;
      let color;
      
      if (skin.rainbow) {
        // Rainbow effect
        const hue = (this.rainbowHue + ratio * 360) % 360;
        color = `hsl(${hue}, 100%, 50%)`;
      } else {
        // Gradient from primary to secondary
        color = this.lerpColor(skin.primary, skin.secondary, ratio);
      }
      
      // Size tapers toward tail
      const size = segmentSize * (1 - ratio * 0.3);
      
      // Glow effect
      this.ctx.shadowColor = skin.glow;
      this.ctx.shadowBlur = isPlayer ? 20 : 10;
      
      // Draw segment
      this.ctx.beginPath();
      this.ctx.arc(screenX, screenY, size / 2, 0, Math.PI * 2);
      this.ctx.fillStyle = color;
      this.ctx.fill();
      
      // Boosting effect
      if (snake.boosting && i > snake.segments.length - 5) {
        this.ctx.beginPath();
        this.ctx.arc(screenX, screenY, size / 2 + 5, 0, Math.PI * 2);
        this.ctx.strokeStyle = skin.glow + '80';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
      }
    }
    
    // Draw head
    const head = snake.segments[0];
    const screenX = head.x - this.cameraX;
    const screenY = head.y - this.cameraY;
    
    // Head glow
    this.ctx.shadowColor = skin.glow;
    this.ctx.shadowBlur = 25;
    
    // Head circle
    this.ctx.beginPath();
    this.ctx.arc(screenX, screenY, segmentSize / 2 + 2, 0, Math.PI * 2);
    this.ctx.fillStyle = skin.primary;
    this.ctx.fill();
    
    this.ctx.shadowBlur = 0;
    
    // Eyes
    const eyeOffset = segmentSize / 4;
    const eyeSize = segmentSize / 6;
    const angle = snake.angle;
    
    // Eye positions
    const leftEyeX = screenX + Math.cos(angle - 0.5) * eyeOffset;
    const leftEyeY = screenY + Math.sin(angle - 0.5) * eyeOffset;
    const rightEyeX = screenX + Math.cos(angle + 0.5) * eyeOffset;
    const rightEyeY = screenY + Math.sin(angle + 0.5) * eyeOffset;
    
    // Draw eyes
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 2);
    this.ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Pupils
    const pupilOffset = eyeSize / 3;
    this.ctx.fillStyle = 'black';
    this.ctx.beginPath();
    this.ctx.arc(
      leftEyeX + Math.cos(angle) * pupilOffset,
      leftEyeY + Math.sin(angle) * pupilOffset,
      eyeSize / 2, 0, Math.PI * 2
    );
    this.ctx.arc(
      rightEyeX + Math.cos(angle) * pupilOffset,
      rightEyeY + Math.sin(angle) * pupilOffset,
      eyeSize / 2, 0, Math.PI * 2
    );
    this.ctx.fill();
    
    // Draw nickname above head
    if (!isPlayer) {
      this.ctx.font = 'bold 14px Rajdhani';
      this.ctx.fillStyle = 'white';
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = 'black';
      this.ctx.shadowBlur = 4;
      this.ctx.fillText(snake.nickname, screenX, screenY - segmentSize - 5);
      this.ctx.shadowBlur = 0;
    }
  }
  
  lerpColor(color1, color2, ratio) {
    const hex = (c) => parseInt(c.slice(1), 16);
    const r = (h, i) => (h >> (16 - i * 8)) & 0xFF;
    
    const h1 = hex(color1);
    const h2 = hex(color2);
    
    const r1 = r(h1, 0), g1 = r(h1, 1), b1 = r(h1, 2);
    const r2 = r(h2, 0), g2 = r(h2, 1), b2 = r(h2, 2);
    
    const red = Math.round(r1 + (r2 - r1) * ratio);
    const green = Math.round(g1 + (g2 - g1) * ratio);
    const blue = Math.round(b1 + (b2 - b1) * ratio);
    
    return `rgb(${red}, ${green}, ${blue})`;
  }
  
  update(deltaTime) {
    this.time += deltaTime;
    this.rainbowHue = (this.rainbowHue + deltaTime * 50) % 360;
    this.updateCamera();
  }
  
  render(gameState, myId) {
    this.clear();
    this.drawGrid();
    this.drawBoundary();
    
    if (gameState) {
      this.drawOrbs(gameState.orbs);
      this.drawSnakes(gameState.players, myId);
    }
  }
}

// Export for browser
window.Renderer = Renderer;
