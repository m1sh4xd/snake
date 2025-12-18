const { v4: uuidv4 } = require('uuid');

/**
 * Generate a unique player ID
 */
function generatePlayerId() {
  return uuidv4();
}

/**
 * Generate a room code (6 uppercase alphanumeric characters)
 */
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Generate a unique orb ID
 */
function generateOrbId() {
  return 'orb_' + Math.random().toString(36).substr(2, 9);
}

module.exports = {
  generatePlayerId,
  generateRoomCode,
  generateOrbId
};
