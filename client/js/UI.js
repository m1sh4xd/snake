/**
 * UI Manager - Handles menu and HUD elements
 */
class UIManager {
  constructor() {
    // Screens
    this.menuScreen = document.getElementById('menu');
    this.gameScreen = document.getElementById('game-screen');
    this.loadingScreen = document.getElementById('loading-screen');
    this.deathScreen = document.getElementById('death-screen');
    this.errorModal = document.getElementById('error-modal');
    
    // Menu elements
    this.nicknameInput = document.getElementById('nickname');
    this.skinSelector = document.getElementById('skin-selector');
    this.roomCodeInput = document.getElementById('room-code');
    this.joinForm = document.getElementById('join-form');
    
    // HUD elements
    this.roomCodeDisplay = document.getElementById('room-code-display');
    this.scoreDisplay = document.getElementById('player-score');
    this.leaderboardList = document.getElementById('leaderboard-list');
    this.deathMessage = document.getElementById('death-message');
    this.finalScore = document.getElementById('final-score');
    this.errorMessage = document.getElementById('error-message');
    
    // Selected skin
    this.selectedSkin = SNAKE_SKINS[0].id;
    
    this.initSkinSelector();
    this.loadSavedNickname();
  }
  
  initSkinSelector() {
    this.skinSelector.innerHTML = '';
    
    for (const skin of SNAKE_SKINS) {
      const option = document.createElement('div');
      option.className = 'skin-option';
      option.dataset.skinId = skin.id;
      option.title = skin.name;
      
      if (skin.rainbow) {
        option.style.background = 'linear-gradient(135deg, red, orange, yellow, green, blue, violet)';
      } else {
        option.style.color = skin.primary;
        option.style.background = `radial-gradient(circle, ${skin.primary}40, transparent)`;
      }
      
      if (skin.id === this.selectedSkin) {
        option.classList.add('selected');
      }
      
      option.addEventListener('click', () => {
        this.selectSkin(skin.id);
      });
      
      this.skinSelector.appendChild(option);
    }
  }
  
  selectSkin(skinId) {
    this.selectedSkin = skinId;
    
    // Update UI
    const options = this.skinSelector.querySelectorAll('.skin-option');
    options.forEach(opt => {
      opt.classList.toggle('selected', opt.dataset.skinId === skinId);
    });
  }
  
  loadSavedNickname() {
    const saved = localStorage.getItem('slither_nickname');
    if (saved) {
      this.nicknameInput.value = saved;
    }
  }
  
  saveNickname(nickname) {
    localStorage.setItem('slither_nickname', nickname);
  }
  
  getNickname() {
    return this.nicknameInput.value.trim() || 'Player';
  }
  
  getSelectedSkin() {
    return this.selectedSkin;
  }
  
  getRoomCode() {
    return this.roomCodeInput.value.trim().toUpperCase();
  }
  
  showScreen(screenId) {
    // Hide all screens
    this.menuScreen.classList.remove('active');
    this.gameScreen.classList.remove('active');
    this.loadingScreen.classList.remove('active');
    
    // Show requested screen
    switch (screenId) {
      case 'menu':
        this.menuScreen.classList.add('active');
        break;
      case 'game':
        this.gameScreen.classList.add('active');
        break;
      case 'loading':
        this.loadingScreen.classList.add('active');
        break;
    }
  }
  
  showJoinForm(show) {
    this.joinForm.classList.toggle('hidden', !show);
    if (show) {
      this.roomCodeInput.focus();
    }
  }
  
  setRoomCode(code) {
    this.roomCodeDisplay.textContent = code;
  }
  
  updateScore(score) {
    this.scoreDisplay.textContent = score;
  }
  
  updateLeaderboard(leaderboard, myId) {
    this.leaderboardList.innerHTML = '';
    
    leaderboard.forEach((player, index) => {
      const li = document.createElement('li');
      
      if (player.id === myId) {
        li.classList.add('you');
      }
      if (!player.alive) {
        li.classList.add('dead');
      }
      
      const rank = document.createElement('span');
      rank.className = 'leader-rank';
      rank.textContent = (index + 1) + '.';
      
      const name = document.createElement('span');
      name.className = 'leader-name';
      name.textContent = player.nickname + (player.id === myId ? ' (You)' : '');
      
      const score = document.createElement('span');
      score.className = 'leader-score';
      score.textContent = player.score;
      
      li.appendChild(rank);
      li.appendChild(name);
      li.appendChild(score);
      
      this.leaderboardList.appendChild(li);
    });
  }
  
  showDeathScreen(killedBy, score, reason) {
    let message = '';
    
    switch (reason) {
      case 'wall':
        message = 'You hit the wall!';
        break;
      case 'headon':
        message = killedBy ? `Head-on collision with ${killedBy}!` : 'Head-on collision!';
        break;
      case 'collision':
        message = killedBy ? `You crashed into ${killedBy}!` : 'You crashed!';
        break;
      default:
        message = killedBy ? `Killed by ${killedBy}` : 'Game Over';
    }
    
    this.deathMessage.textContent = message;
    this.finalScore.textContent = score;
    this.deathScreen.classList.remove('hidden');
  }
  
  hideDeathScreen() {
    this.deathScreen.classList.add('hidden');
  }
  
  showError(message) {
    this.errorMessage.textContent = message;
    this.errorModal.classList.remove('hidden');
  }
  
  hideError() {
    this.errorModal.classList.add('hidden');
  }
  
  copyRoomCode() {
    const code = this.roomCodeDisplay.textContent;
    navigator.clipboard.writeText(code).then(() => {
      // Visual feedback
      const btn = document.getElementById('btn-copy-code');
      btn.textContent = '✓';
      setTimeout(() => {
        btn.textContent = '📋';
      }, 1000);
    });
  }
}

// Export for browser
window.UIManager = UIManager;
