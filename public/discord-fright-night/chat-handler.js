export class ChatHandler {
    constructor(options = {}) {
        this.messageList = document.querySelector('.message-list');
        this.typingBox = document.querySelector('.typing-box input');
        this.room = null;
        this.messageHistory = [];
        this.historyPosition = -1;
        this.typing = false;
        this.typingTimeout = null;

                this.maxMessageHistory = 15;

                this.typingIndicatorDelay = 3000;

                this.randomEffectProbability = 0.15;

                this.randomEffectDelayRange = [1500, 7000];

                this.enhancedInteractionProbability = 0.08;

                this.messageLengthFearMultiplier = 0.1;

                this.rapidMessageThreshold = 3;

                this.rapidMessageWindow = 10000;

        // NEW: Enhanced message tracking
        this.recentMessageTimes = [];
        this.messageInteractionHistory = [];

        this.init();

        // Enable typing
        this.typingBox.disabled = false;
        this.typingBox.placeholder = "Message #general";

        // Add typing indicator functionality
        this.addTypingIndicator();
    }

    init() {
        // Set up event listeners
        this.typingBox.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && this.typingBox.value.trim() !== '') {
                this.sendMessage(this.typingBox.value);
                this.typingBox.value = '';
                this.historyPosition = -1;
            }
        });

        // Add message history navigation
        this.typingBox.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' && this.messageHistory.length > 0) {
                e.preventDefault();
                this.historyPosition = Math.min(this.historyPosition + 1, this.messageHistory.length - 1);
                this.typingBox.value = this.messageHistory[this.historyPosition];
            } else if (e.key === 'ArrowDown' && this.historyPosition >= 0) {
                e.preventDefault();
                this.historyPosition = Math.max(this.historyPosition - 1, -1);
                this.typingBox.value = this.historyPosition >= 0 ?
                    this.messageHistory[this.historyPosition] : '';
            }
        });

        // Handle command styling
        this.typingBox.addEventListener('input', () => {
            if (this.typingBox.value.startsWith('!')) {
                this.typingBox.classList.add('bot-command');
            } else {
                this.typingBox.classList.remove('bot-command');
            }
        });

        // Add context menu for right-click
        this.setupContextMenu();
    }

    setRoom(room) {
        this.room = room;
    }

    addTypingIndicator() {
        let typingTimer = null;
        
        this.typingBox.addEventListener('input', () => {
            if (!this.typing && this.typingBox.value.trim()) {
                this.typing = true;
                if (this.room) {
                    this.room.updatePresence({ typing: true });
                }
            }
            
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                this.typing = false;
                if (this.room) {
                    this.room.updatePresence({ typing: false });
                }
            }, this.typingIndicatorDelay);
        });
    }

    sendMessage(text) {
        if (!text.trim()) return;

        // Add to message history
        this.messageHistory.unshift(text);
        if (this.messageHistory.length > this.maxMessageHistory) {
            this.messageHistory.pop();
        }

        // Check if command
        if (text.startsWith('!')) {
            this.handleBotCommand(text);
            return;
        }

        // NEW: Enhanced message analysis and feedback
        this.analyzeMessageForHorrorEffects(text);
        this.trackMessageTiming();

        // Add message to our UI
        this.addUserMessage(this.getUsername(), text, this.getUserAvatar());

        // Broadcast message to others in multiplayer
        if (this.room) {
            this.room.send({
                type: "chat_message",
                message: text,
                clientId: this.room.clientId,
                username: this.getUsername()
            });
        }

        // Random horror effect
        if (Math.random() < this.randomEffectProbability) {
            const delay = Math.floor(
                this.randomEffectDelayRange[0] + 
                Math.random() * (this.randomEffectDelayRange[1] - this.randomEffectDelayRange[0])
            );
            
            setTimeout(() => {
                if (typeof window.triggerEffectForAll === 'function') {
                    window.triggerEffectForAll('glitch');
                } else if (typeof window.triggerVisualGlitch === 'function') {
                    window.triggerVisualGlitch();
                }
            }, delay);
        }
    }

    analyzeMessageForHorrorEffects(text) {
        const lowerText = text.toLowerCase();
        
                const horrorKeywordFearIncrease = 5;
        
                const desperateMessageFearIncrease = 8;
        
        // Horror keywords detection
        const horrorKeywords = ['help', 'scared', 'afraid', 'dark', 'shadow', 'ghost', 'monster', 'nightmare', 'terror', 'scream'];
        const desperateKeywords = ['please', 'stop', 'can\'t', 'won\'t', 'don\'t', 'no', 'leave me alone'];
        
        let horrorScore = 0;
        let desperateScore = 0;
        
        horrorKeywords.forEach(keyword => {
            if (lowerText.includes(keyword)) horrorScore++;
        });
        
        desperateKeywords.forEach(keyword => {
            if (lowerText.includes(keyword)) desperateScore++;
        });
        
        // Trigger effects based on message content
        if (horrorScore > 0 && window.gameManager) {
            window.gameManager.increaseFearLevel(horrorScore * horrorKeywordFearIncrease);
            
            if (horrorScore >= 2) {
                createParticleEffect('horror', window.innerWidth / 2, window.innerHeight / 2, horrorScore * 3);
            }
        }
        
        if (desperateScore > 0 && window.gameManager) {
            window.gameManager.increaseFearLevel(desperateScore * desperateMessageFearIncrease);
            window.gameManager.decreaseSanity(desperateScore * 3);
            
            if (desperateScore >= 2) {
                createAdvancedDistortion(desperateScore * 0.5);
            }
        }
        
        // Length-based effects
                const longMessageThreshold = 100;
        
                const shortMessageThreshold = 10;
        
        if (text.length > longMessageThreshold) {
            // Long messages suggest explanation/panic
            const lengthFear = Math.floor(text.length * this.messageLengthFearMultiplier);
            if (window.gameManager) {
                window.gameManager.increaseFearLevel(lengthFear);
            }
        } else if (text.length < shortMessageThreshold) {
            // Very short messages suggest terror/speechlessness
            if (window.gameManager) {
                window.gameManager.decreaseSanity(2);
            }
        }
        
        // All caps detection (shouting/panic)
        const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
        
                const capsPanicThreshold = 0.7;
        
        if (capsRatio > capsPanicThreshold && text.length > 5) {
            if (window.gameManager) {
                                const capsPanicFearIncrease = 10;
                
                window.gameManager.increaseFearLevel(capsPanicFearIncrease);
            }
            
            triggerSubtleGlitch();
        }
    }

    trackMessageTiming() {
        const now = Date.now();
        this.recentMessageTimes.push(now);
        
        // Clean old message times
        this.recentMessageTimes = this.recentMessageTimes.filter(time => 
            now - time < this.rapidMessageWindow
        );
        
        // Check for rapid messaging (panic behavior)
        if (this.recentMessageTimes.length >= this.rapidMessageThreshold) {
            this.triggerRapidMessagingEffect();
        }
    }

    triggerRapidMessagingEffect() {
        this.addSystemMessage("Your rapid messages echo strangely in the void...");
        
        if (window.gameManager) {
                        const rapidMessagingFearIncrease = 12;
            
            window.gameManager.increaseFearLevel(rapidMessagingFearIncrease);
            
                        const rapidMessagingSanityDecrease = 5;
            
            window.gameManager.decreaseSanity(rapidMessagingSanityDecrease);
        }
        
        triggerVisualGlitch();
        
        // Reset timing to prevent spam
        this.recentMessageTimes = [];
    }

    handleBotCommand(command) {
        const commandLower = command.toLowerCase();
        
        if (commandLower === '!help') {
            this.showHelp();
        } else if (commandLower === '!users' || commandLower === '!online') {
            this.listConnectedUsers();
        } else if (commandLower === '!creepy') {
            this.triggerCreepySequence();
        } else if (commandLower === '!jumpscare') {
            if (typeof window.triggerEffectForAll === 'function') {
                window.triggerEffectForAll('jumpscare');
                this.addSystemMessage("Triggering jumpscare...");
            }
        } else if (commandLower === '!glitch') {
            if (typeof window.triggerEffectForAll === 'function') {
                window.triggerEffectForAll('glitch');
                this.addSystemMessage("Triggering visual glitch...");
            }
        } else {
            this.addSystemMessage(`Unknown command: ${command}`);
        }
    }

    triggerCreepySequence() {
        this.addSystemMessage("Initiating creepy sequence...");
        
                const messageCount = 4;
        
                const messageDelay = 2000;
        
                const enhancedEffectProbability = 0.6;
        
        const messages = [
            "Something is watching you...",
            "Can you feel it?",
            "It's getting closer...",
            "Look behind you...",
            "Did you hear that?",
            "It's standing right next to you now...",
            "Don't turn around...",
            "It can see you through the screen...",
            "Your reflection moved...",
            "The temperature just dropped...",
            "You're not supposed to be here...",
            "They're all waiting for you..."
        ];
        
        for (let i = 0; i < messageCount; i++) {
            setTimeout(() => {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                this.addRemoteUserMessage("Unknown", msg, "default_avatar.png");
                
                if (typeof window.triggerEffectForAll === 'function' && Math.random() < enhancedEffectProbability) {
                    const effects = ['glitch', 'static', 'shake', 'blood'];
                    const randomEffect = effects[Math.floor(Math.random() * effects.length)];
                    window.triggerEffectForAll(randomEffect);
                }
            }, i * messageDelay);
        }
    }

    listConnectedUsers() {
        if (!this.room || !this.room.peers) {
            this.addSystemMessage("No connected users");
            return;
        }
        
        const peers = Object.values(this.room.peers);
        const usernames = peers.map(peer => peer.username);
        
        this.addSystemMessage(`Connected users (${usernames.length}): ${usernames.join(', ')}`);
    }

    showHelp() {
        this.addBotMessage(`
            <strong>Available Commands:</strong><br>
            !help - Show this help message<br>
            !users - List connected users<br>
            !creepy - Trigger a creepy message sequence<br>
            !jumpscare - Trigger a jumpscare for everyone<br>
            !glitch - Trigger a visual glitch effect
        `);
    }

    addUserMessage(username, content, avatarUrl = 'default_avatar.png') {
        const messageEl = document.createElement('div');
        messageEl.className = 'message';
        messageEl.innerHTML = `
            <div class="message-avatar">
                <img src="${avatarUrl}" alt="User">
            </div>
            <div class="message-content">
                <div class="message-header">
                    <div class="message-author">${username}</div>
                    <div class="message-timestamp">${this.getCurrentTimestamp()}</div>
                </div>
                <div class="message-text">${this.formatMessage(content)}</div>
            </div>
        `;

        this.messageList.appendChild(messageEl);
        this.messageList.scrollTop = this.messageList.scrollHeight;

        // NEW: Enhanced message appearance with improved animations
        if (typeof animateMessageEntrance === 'function') {
            animateMessageEntrance(messageEl);
        }

        // Enhanced message appearance effect
        if (Math.random() < this.enhancedInteractionProbability) {
            setTimeout(() => {
                const rect = messageEl.getBoundingClientRect();
                createParticleEffect('horror', rect.right, rect.top + rect.height / 2, 3);
                
                                const messageGlowDuration = 2000;
                
                messageEl.style.boxShadow = '0 0 10px rgba(255, 0, 0, 0.3)';
                setTimeout(() => {
                    messageEl.style.boxShadow = '';
                }, messageGlowDuration);
            }, 500);
        }
    }

    addRemoteUserMessage(username, content, avatarUrl = 'default_avatar.png') {
        const messageEl = document.createElement('div');
        messageEl.className = 'message';
        messageEl.innerHTML = `
            <div class="message-avatar">
                <img src="${avatarUrl}" alt="User">
            </div>
            <div class="message-content">
                <div class="message-header">
                    <div class="message-author">${username}</div>
                    <div class="message-timestamp">${this.getCurrentTimestamp()}</div>
                </div>
                <div class="message-text">${this.formatMessage(content)}</div>
            </div>
        `;

        this.messageList.appendChild(messageEl);
        this.messageList.scrollTop = this.messageList.scrollHeight;

        // Enhanced flickering effect for remote messages with polish
        messageEl.style.animation = 'flicker 2s ease-in-out';
        
        // NEW: Add enhanced entrance animation
        if (typeof animateMessageEntrance === 'function') {
            animateMessageEntrance(messageEl);
        }
        
                const remoteMessageEffectProbability = 0.2;
        
        if (Math.random() < remoteMessageEffectProbability) {
            setTimeout(() => {
                messageEl.classList.add('hallucination-text');
                setTimeout(() => {
                    messageEl.classList.remove('hallucination-text');
                }, 3000);
            }, 1000);
        }
    }

    addBotMessage(content) {
        const botMessage = document.createElement('div');
        botMessage.className = 'message';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <img src="default_avatar.png" alt="Bot">
            </div>
            <div class="message-content">
                <div class="message-header">
                    <div class="message-author bot">HauntedBot</div>
                    <div class="message-timestamp">${this.getCurrentTimestamp()}</div>
                </div>
                <div class="message-text">${content}</div>
            </div>
        `;

        this.messageList.appendChild(botMessage);
        this.messageList.scrollTop = this.messageList.scrollHeight;
    }

    addSystemMessage(text) {
        const systemMsg = document.createElement('div');
        systemMsg.className = 'message system-message';
        systemMsg.innerHTML = `<div class="message-text">${text}</div>`;
        this.messageList.appendChild(systemMsg);
        this.messageList.scrollTop = this.messageList.scrollHeight;
    }

    formatMessage(message) {
        let formatted = message
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');

        // Format URLs
        formatted = formatted.replace(
            /(https?:\/\/[^\s]+)/g,
            '<a href="$1" target="_blank" class="discord-link">$1</a>'
        );

        // Format code blocks
        formatted = formatted.replace(
            /`([^`]+)`/g,
            '<code>$1</code>'
        );

        // Format bold text
        formatted = formatted.replace(
            /\*\*([^*]+)\*\*/g,
            '<strong>$1</strong>'
        );

        // Format italic text
        formatted = formatted.replace(
            /\*([^*]+)\*/g,
            '<em>$1</em>'
        );

        return formatted;
    }

    getCurrentTimestamp() {
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    getUsername() {
        return this.room ? 
            this.room.peers[this.room.clientId]?.username || 'You' : 
            'You';
    }

    getUserAvatar() {
        return this.room ? 
            this.room.peers[this.room.clientId]?.avatarUrl || 'default_avatar.png' : 
            'default_avatar.png';
    }

    setupContextMenu() {
        // Simple context menu for messages
        this.messageList.addEventListener('contextmenu', (e) => {
            const messageEl = e.target.closest('.message');
            if (!messageEl) return;
            
            e.preventDefault();
            
            const menu = document.createElement('div');
            menu.className = 'message-context-menu';
            menu.style.position = 'absolute';
            menu.style.left = `${e.pageX}px`;
            menu.style.top = `${e.pageY}px`;
            menu.style.background = '#36393f';
            menu.style.border = '1px solid #202225';
            menu.style.borderRadius = '4px';
            menu.style.padding = '8px 0';
            menu.style.zIndex = '1000';
            menu.style.boxShadow = '0 2px 10px rgba(0,0,0,0.5)';
            
            menu.innerHTML = `
                <div class="context-menu-item" style="padding: 6px 12px; cursor: pointer;">Copy Text</div>
                <div class="context-menu-item" style="padding: 6px 12px; cursor: pointer;">Reply</div>
            `;
            
            document.body.appendChild(menu);
            
            const closeMenu = () => {
                if (menu.parentElement) {
                    menu.parentElement.removeChild(menu);
                }
                document.removeEventListener('click', closeMenu);
            };
            
            setTimeout(() => {
                document.addEventListener('click', closeMenu);
            }, 10);
            
            const items = menu.querySelectorAll('.context-menu-item');
            items[0].addEventListener('click', () => {
                const text = messageEl.querySelector('.message-text').textContent;
                navigator.clipboard.writeText(text).catch(err => console.error('Failed to copy text:', err));
            });
            
            items[1].addEventListener('click', () => {
                const author = messageEl.querySelector('.message-author')?.textContent || 'Unknown';
                this.typingBox.value = `@${author} `;
                this.typingBox.focus();
            });
        });
    }
}

// Initialize the chat handler
document.addEventListener('DOMContentLoaded', () => {
    window.chatHandler = new ChatHandler();
});