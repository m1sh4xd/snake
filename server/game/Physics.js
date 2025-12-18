const { GAME_CONFIG } = require('../../shared/constants');

class Physics {
  /**
   * Check if a point is inside a circle
   */
  static pointInCircle(px, py, cx, cy, radius) {
    const dx = px - cx;
    const dy = py - cy;
    return (dx * dx + dy * dy) <= (radius * radius);
  }
  
  /**
   * Check if two circles intersect
   */
  static circlesIntersect(x1, y1, r1, x2, y2, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < (r1 + r2);
  }
  
  /**
   * Get distance between two points
   */
  static distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  }
  
  /**
   * Check if snake head collides with orb
   */
  static checkOrbCollision(snake, orb) {
    return this.circlesIntersect(
      snake.x, snake.y, GAME_CONFIG.HEAD_COLLISION_RADIUS,
      orb.x, orb.y, orb.size
    );
  }
  
  /**
   * Check if snake head collides with another snake's body
   */
  static checkSnakeCollision(snake1, snake2) {
    if (!snake1.alive || !snake2.alive) return false;
    if (snake1.id === snake2.id) return false;
    
    const headRadius = GAME_CONFIG.HEAD_COLLISION_RADIUS;
    const segmentRadius = GAME_CONFIG.SEGMENT_SIZE / 2;
    
    // Check collision with snake2's body segments (skip the head)
    for (let i = 1; i < snake2.segments.length; i++) {
      const segment = snake2.segments[i];
      if (this.circlesIntersect(
        snake1.x, snake1.y, headRadius,
        segment.x, segment.y, segmentRadius
      )) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Check if snake head collides with own body (self-collision)
   */
  static checkSelfCollision(snake) {
    if (!snake.alive) return false;
    
    const headRadius = GAME_CONFIG.HEAD_COLLISION_RADIUS;
    const segmentRadius = GAME_CONFIG.SEGMENT_SIZE / 2;
    
    // Skip first few segments near the head
    for (let i = 10; i < snake.segments.length; i++) {
      const segment = snake.segments[i];
      if (this.circlesIntersect(
        snake.x, snake.y, headRadius,
        segment.x, segment.y, segmentRadius
      )) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Check if snake head collides with wall
   */
  static checkWallCollision(snake) {
    const margin = GAME_CONFIG.HEAD_COLLISION_RADIUS;
    return (
      snake.x <= margin ||
      snake.x >= GAME_CONFIG.MAP_WIDTH - margin ||
      snake.y <= margin ||
      snake.y >= GAME_CONFIG.MAP_HEIGHT - margin
    );
  }
  
  /**
   * Check head-on collision between two snakes
   */
  static checkHeadOnCollision(snake1, snake2) {
    if (!snake1.alive || !snake2.alive) return false;
    if (snake1.id === snake2.id) return false;
    
    const headRadius = GAME_CONFIG.HEAD_COLLISION_RADIUS;
    
    return this.circlesIntersect(
      snake1.x, snake1.y, headRadius,
      snake2.x, snake2.y, headRadius
    );
  }
  
  /**
   * Find a safe spawn position away from other snakes
   */
  static findSafeSpawnPosition(existingSnakes) {
    const maxAttempts = 50;
    const safeDistance = GAME_CONFIG.SAFE_SPAWN_DISTANCE;
    const margin = 200;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const x = margin + Math.random() * (GAME_CONFIG.MAP_WIDTH - margin * 2);
      const y = margin + Math.random() * (GAME_CONFIG.MAP_HEIGHT - margin * 2);
      
      let safe = true;
      for (const snake of existingSnakes) {
        if (!snake.alive) continue;
        
        // Check distance from snake head
        if (this.distance(x, y, snake.x, snake.y) < safeDistance) {
          safe = false;
          break;
        }
        
        // Check distance from snake segments
        for (const segment of snake.segments) {
          if (this.distance(x, y, segment.x, segment.y) < safeDistance / 2) {
            safe = false;
            break;
          }
        }
        
        if (!safe) break;
      }
      
      if (safe) {
        return { x, y };
      }
    }
    
    // If no safe spot found, return random position
    return {
      x: margin + Math.random() * (GAME_CONFIG.MAP_WIDTH - margin * 2),
      y: margin + Math.random() * (GAME_CONFIG.MAP_HEIGHT - margin * 2)
    };
  }
}

module.exports = Physics;
