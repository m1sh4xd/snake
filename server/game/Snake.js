const { GAME_CONFIG, SNAKE_SKINS } = require('../../shared/constants');

class Snake {
  constructor(id, nickname, skinId, x, y) {
    this.id = id;
    this.nickname = nickname;
    this.skinId = skinId;
    this.skin = SNAKE_SKINS.find(s => s.id === skinId) || SNAKE_SKINS[0];
    
    // Position and movement
    this.x = x;
    this.y = y;
    this.angle = Math.random() * Math.PI * 2;
    this.targetAngle = this.angle;
    this.speed = GAME_CONFIG.BASE_SPEED;
    this.boosting = false;
    
    // Snake body segments
    this.segments = [];
    this.initSegments();
    
    // Score and state
    this.score = 0;
    this.alive = true;
    this.kills = 0;
    
    // Boost management
    this.boostAccumulator = 0;
  }
  
  initSegments() {
    const segmentDistance = GAME_CONFIG.SEGMENT_SIZE + GAME_CONFIG.SEGMENT_SPACING;
    for (let i = 0; i < GAME_CONFIG.INITIAL_LENGTH; i++) {
      this.segments.push({
        x: this.x - Math.cos(this.angle) * segmentDistance * i,
        y: this.y - Math.sin(this.angle) * segmentDistance * i
      });
    }
  }
  
  setInput(angle, boosting) {
    this.targetAngle = angle;
    this.boosting = boosting && this.segments.length > 3; // Need minimum length to boost
  }
  
  update(deltaTime) {
    if (!this.alive) return;
    
    // Smooth turning
    let angleDiff = this.targetAngle - this.angle;
    
    // Normalize angle difference to [-PI, PI]
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    
    // Apply turn rate limit
    const maxTurn = GAME_CONFIG.TURN_RATE;
    if (Math.abs(angleDiff) > maxTurn) {
      angleDiff = Math.sign(angleDiff) * maxTurn;
    }
    this.angle += angleDiff;
    
    // Set speed based on boost
    this.speed = this.boosting ? GAME_CONFIG.BOOST_SPEED : GAME_CONFIG.BASE_SPEED;
    
    // Handle boost cost
    if (this.boosting) {
      this.boostAccumulator += GAME_CONFIG.BOOST_COST * deltaTime;
      if (this.boostAccumulator >= 1) {
        const segmentsToRemove = Math.floor(this.boostAccumulator);
        this.boostAccumulator -= segmentsToRemove;
        for (let i = 0; i < segmentsToRemove && this.segments.length > 3; i++) {
          this.segments.pop();
        }
      }
    }
    
    // Move head
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    
    // Wrap around or clamp to map boundaries
    this.x = Math.max(0, Math.min(GAME_CONFIG.MAP_WIDTH, this.x));
    this.y = Math.max(0, Math.min(GAME_CONFIG.MAP_HEIGHT, this.y));
    
    // Update segments to follow head
    this.updateSegments();
  }
  
  updateSegments() {
    const segmentDistance = GAME_CONFIG.SEGMENT_SIZE + GAME_CONFIG.SEGMENT_SPACING;
    
    // Insert new head position
    this.segments.unshift({ x: this.x, y: this.y });
    
    // Maintain proper spacing between segments
    let totalLength = 0;
    const desiredLength = this.segments.length * segmentDistance;
    
    for (let i = 1; i < this.segments.length; i++) {
      const prev = this.segments[i - 1];
      const curr = this.segments[i];
      
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > segmentDistance) {
        const ratio = segmentDistance / dist;
        curr.x = prev.x + dx * ratio;
        curr.y = prev.y + dy * ratio;
      }
      
      totalLength += segmentDistance;
    }
    
    // Remove extra segment to maintain length
    if (this.segments.length > this.getLength()) {
      this.segments.pop();
    }
  }
  
  grow(amount) {
    const segmentDistance = GAME_CONFIG.SEGMENT_SIZE + GAME_CONFIG.SEGMENT_SPACING;
    for (let i = 0; i < amount; i++) {
      const lastSegment = this.segments[this.segments.length - 1];
      const prevSegment = this.segments[this.segments.length - 2] || lastSegment;
      
      const angle = Math.atan2(
        lastSegment.y - prevSegment.y,
        lastSegment.x - prevSegment.x
      );
      
      this.segments.push({
        x: lastSegment.x + Math.cos(angle) * segmentDistance,
        y: lastSegment.y + Math.sin(angle) * segmentDistance
      });
    }
    this.score += amount;
  }
  
  getLength() {
    return GAME_CONFIG.INITIAL_LENGTH + this.score;
  }
  
  die() {
    this.alive = false;
  }
  
  respawn(x, y) {
    this.x = x;
    this.y = y;
    this.angle = Math.random() * Math.PI * 2;
    this.targetAngle = this.angle;
    this.speed = GAME_CONFIG.BASE_SPEED;
    this.boosting = false;
    this.segments = [];
    this.initSegments();
    this.score = 0;
    this.alive = true;
    this.boostAccumulator = 0;
  }
  
  getHeadPosition() {
    return { x: this.x, y: this.y };
  }
  
  getState() {
    return {
      id: this.id,
      nickname: this.nickname,
      skinId: this.skinId,
      x: this.x,
      y: this.y,
      angle: this.angle,
      segments: this.segments.map(s => ({ x: Math.round(s.x), y: Math.round(s.y) })),
      score: this.score,
      alive: this.alive,
      boosting: this.boosting,
      kills: this.kills
    };
  }
}

module.exports = Snake;
