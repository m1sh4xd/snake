/**
 * Input Manager - Handles mouse and keyboard input
 */
class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 0;
    this.mouseY = 0;
    this.angle = 0;
    this.boosting = false;
    this.chatActive = false;
    
    this.callbacks = {
      onBoostStart: null,
      onBoostEnd: null,
      onChatSubmit: null,
      onChatToggle: null
    };
    
    this.setupEventListeners();
  }
  
  setupEventListeners() {
    // Mouse move
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
    
    // Mouse down (boost)
    document.addEventListener('mousedown', (e) => {
      if (e.button === 0 && !this.chatActive) {
        this.startBoost();
      }
    });
    
    // Mouse up (stop boost)
    document.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.stopBoost();
      }
    });
    
    // Touch events for mobile
    document.addEventListener('touchstart', (e) => {
      if (!this.chatActive && e.touches.length > 0) {
        this.mouseX = e.touches[0].clientX;
        this.mouseY = e.touches[0].clientY;
        this.startBoost();
      }
    });
    
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.mouseX = e.touches[0].clientX;
        this.mouseY = e.touches[0].clientY;
        e.preventDefault();
      }
    }, { passive: false });
    
    document.addEventListener('touchend', () => {
      this.stopBoost();
    });
    
    // Keyboard events
    document.addEventListener('keydown', (e) => {
      // Space for boost
      if (e.code === 'Space' && !this.chatActive) {
        e.preventDefault();
        this.startBoost();
      }
      
      // Enter for chat
      if (e.code === 'Enter') {
        this.toggleChat();
      }
      
      // Escape to close chat
      if (e.code === 'Escape' && this.chatActive) {
        this.closeChat();
      }
    });
    
    document.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        this.stopBoost();
      }
    });
  }
  
  startBoost() {
    if (!this.boosting) {
      this.boosting = true;
      if (this.callbacks.onBoostStart) {
        this.callbacks.onBoostStart();
      }
    }
  }
  
  stopBoost() {
    if (this.boosting) {
      this.boosting = false;
      if (this.callbacks.onBoostEnd) {
        this.callbacks.onBoostEnd();
      }
    }
  }
  
  toggleChat() {
    const chatInput = document.getElementById('chat-input');
    
    if (this.chatActive) {
      // Submit chat message
      const message = chatInput.value.trim();
      if (message && this.callbacks.onChatSubmit) {
        this.callbacks.onChatSubmit(message);
      }
      chatInput.value = '';
      chatInput.blur();
      this.chatActive = false;
    } else {
      // Open chat
      this.chatActive = true;
      chatInput.focus();
    }
    
    if (this.callbacks.onChatToggle) {
      this.callbacks.onChatToggle(this.chatActive);
    }
  }
  
  closeChat() {
    const chatInput = document.getElementById('chat-input');
    chatInput.value = '';
    chatInput.blur();
    this.chatActive = false;
    
    if (this.callbacks.onChatToggle) {
      this.callbacks.onChatToggle(false);
    }
  }
  
  calculateAngle(playerX, playerY, cameraX, cameraY) {
    // Convert mouse position to game world coordinates
    const screenCenterX = this.canvas.width / 2;
    const screenCenterY = this.canvas.height / 2;
    
    // Mouse offset from screen center
    const dx = this.mouseX - screenCenterX;
    const dy = this.mouseY - screenCenterY;
    
    // Calculate angle
    this.angle = Math.atan2(dy, dx);
    return this.angle;
  }
  
  getInput() {
    return {
      angle: this.angle,
      boosting: this.boosting && !this.chatActive
    };
  }
  
  on(event, callback) {
    this.callbacks[event] = callback;
  }
}

// Export for browser
window.InputManager = InputManager;
