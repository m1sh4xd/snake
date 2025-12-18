/**
 * Audio Manager - Handles sound effects
 */
class AudioManager {
  constructor() {
    this.enabled = true;
    this.volume = 0.5;
    this.audioContext = null;
    this.sounds = {};
    
    this.init();
  }
  
  init() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
      this.enabled = false;
    }
  }
  
  // Resume audio context (needed after user interaction)
  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
  
  // Generate sounds programmatically (no external files needed)
  playCollect() {
    if (!this.enabled) return;
    this.playTone(880, 0.1, 'sine', 0.3);
    setTimeout(() => this.playTone(1100, 0.1, 'sine', 0.2), 50);
  }
  
  playBoost() {
    if (!this.enabled) return;
    this.playNoise(0.05, 0.1);
  }
  
  playDeath() {
    if (!this.enabled) return;
    this.playTone(200, 0.3, 'sawtooth', 0.4);
    setTimeout(() => this.playTone(150, 0.3, 'sawtooth', 0.3), 100);
    setTimeout(() => this.playTone(100, 0.4, 'sawtooth', 0.2), 200);
  }
  
  playKill() {
    if (!this.enabled) return;
    this.playTone(440, 0.1, 'square', 0.3);
    setTimeout(() => this.playTone(554, 0.1, 'square', 0.3), 100);
    setTimeout(() => this.playTone(659, 0.15, 'square', 0.3), 200);
  }
  
  playJoin() {
    if (!this.enabled) return;
    this.playTone(523, 0.1, 'sine', 0.2);
    setTimeout(() => this.playTone(659, 0.15, 'sine', 0.2), 100);
  }
  
  playChat() {
    if (!this.enabled) return;
    this.playTone(1000, 0.05, 'sine', 0.1);
  }
  
  playTone(frequency, duration, type = 'sine', volume = 0.5) {
    if (!this.audioContext) return;
    
    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      
      gainNode.gain.setValueAtTime(volume * this.volume, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (e) {
      console.warn('Error playing tone:', e);
    }
  }
  
  playNoise(duration, volume = 0.3) {
    if (!this.audioContext) return;
    
    try {
      const bufferSize = this.audioContext.sampleRate * duration;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const output = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const noise = this.audioContext.createBufferSource();
      noise.buffer = buffer;
      
      const gainNode = this.audioContext.createGain();
      gainNode.gain.setValueAtTime(volume * this.volume, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      
      // Add filter for whoosh effect
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);
      filter.frequency.linearRampToValueAtTime(3000, this.audioContext.currentTime + duration);
      
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      noise.start();
    } catch (e) {
      console.warn('Error playing noise:', e);
    }
  }
  
  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
  }
  
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

// Export for browser
window.AudioManager = AudioManager;
