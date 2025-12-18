/**
 * Chat Manager - Handles in-game chat
 */
class ChatManager {
  constructor() {
    this.messagesContainer = document.getElementById('chat-messages');
    this.maxMessages = 50;
    this.messages = [];
  }
  
  addMessage(data) {
    const { playerId, nickname, message, timestamp } = data;
    
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message';
    
    const senderEl = document.createElement('span');
    senderEl.className = 'sender';
    senderEl.textContent = nickname + ': ';
    
    const textEl = document.createElement('span');
    textEl.className = 'text';
    textEl.textContent = message;
    
    messageEl.appendChild(senderEl);
    messageEl.appendChild(textEl);
    
    this.messagesContainer.appendChild(messageEl);
    this.messages.push(messageEl);
    
    // Limit messages
    if (this.messages.length > this.maxMessages) {
      const old = this.messages.shift();
      old.remove();
    }
    
    // Scroll to bottom
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    
    return messageEl;
  }
  
  addSystemMessage(text) {
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message system';
    messageEl.textContent = text;
    
    this.messagesContainer.appendChild(messageEl);
    this.messages.push(messageEl);
    
    // Limit messages
    if (this.messages.length > this.maxMessages) {
      const old = this.messages.shift();
      old.remove();
    }
    
    // Scroll to bottom
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    
    return messageEl;
  }
  
  loadHistory(history) {
    for (const msg of history) {
      this.addMessage(msg);
    }
  }
  
  clear() {
    this.messagesContainer.innerHTML = '';
    this.messages = [];
  }
}

// Export for browser
window.ChatManager = ChatManager;
