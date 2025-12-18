/**
 * Main Entry Point
 * Initializes and starts the game
 */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('🐍 Slither Arena - Initializing...');
  
  // Create and start game
  const game = new Game();
  game.start();
  
  // Expose game to console for debugging
  window.game = game;
  
  console.log('🐍 Slither Arena - Ready!');
});
