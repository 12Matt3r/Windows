// Converting to ES6 module format
import { createStaticSound, playStatic, triggerVisualGlitch, triggerJumpscare } from './effects.js';

const interactionJumpscareProbability = 0.0003;

const shareEffectProbability = 0.3;

const jumpscareFearIncrease = 25;

const afterMessageEffectProbability = 0.1;

const investigationJumpscareProbability = 0.3;

class DiscordMultiplayer {
    constructor() {
        this.room = null;
        this.clientId = null;
        this.messageList = document.querySelector('.message-list');
        this.typingBox = document.querySelector('.typing-box input');
        this.init();
    }

    async init() {
        try {
            // Initialize websim socket for multiplayer
            this.room = new WebsimSocket();
            await this.room.initialize();

            // Subscribe to presence and room state changes
            this.setupSubscriptions();

            // Setup UI elements
            this.setupUIElements();

            // Update user info
            this.updateUserInfo();

            // Connect to chat handler if available
            if (window.chatHandler) {
                window.chatHandler.setRoom(this.room);
            }

            // Send joined message
            this.addSystemMessage('You have joined the haunted channel...');
            console.log('Discord multiplayer initialized');
        } catch (err) {
            console.error('Error initializing multiplayer:', err);
            this.addSystemMessage('Failed to connect to the haunted realm...');
        }
    }

    setupSubscriptions() {
        // Subscribe to presence updates (player statuses)
        this.room.subscribePresence((presence) => {
            this.handlePresenceUpdate(presence);
        });

        // Subscribe to room state updates (shared game state)
        this.room.subscribeRoomState((roomState) => {
            this.handleRoomStateUpdate(roomState);
        });

        // Subscribe to presence update requests (player interactions)
        this.room.subscribePresenceUpdateRequests((updateRequest, fromClientId) => {
            this.handleUpdateRequests(updateRequest, fromClientId);
        });

        // Handle incoming messages
        this.room.onmessage = (event) => {
            const data = event.data;
            switch (data.type) {
                case "connected":
                    this.handlePlayerJoined(data);
                    break;
                case "disconnected":
                    this.handlePlayerLeft(data);
                    break;
                case "chat_message":
                    this.handleChatMessage(data);
                    break;
                case "jumpscare":
                    this.triggerRemoteJumpscare(data);
                    break;
                case "sound_effect":
                    this.playRemoteSoundEffect(data);
                    break;
                case "horror_challenge_started":
                    this.handleHorrorChallengeStarted(data);
                    break;
                case "horror_challenge_completed":
                    this.handleHorrorChallengeCompleted(data);
                    break;
                default:
                    console.log("Received unknown event:", data);
            }
        };
    }

    setupUIElements() {
        // Make channel switching more interactive
        const channels = document.querySelectorAll('.channel');
        channels.forEach(channel => {
            channel.addEventListener('click', () => {
                // Remove active class from current active channel
                const currentActive = document.querySelector('.channel.active');
                if (currentActive) {
                    currentActive.classList.remove('active');
                }
                
                // Add active class to clicked channel
                channel.classList.add('active');
                
                // Update channel header
                const channelName = channel.textContent.trim();
                const headerEl = document.querySelector('.channel-header h3');
                if (headerEl) {
                    headerEl.textContent = `# ${channelName}`;
                }
                
                // Update typing box placeholder
                if (this.typingBox) {
                    this.typingBox.placeholder = `Message #${channelName}`;
                }
                
                // Trigger a subtle glitch effect on channel change
                setTimeout(() => {
                    if (typeof triggerVisualGlitch === 'function') {
                        triggerVisualGlitch();
                    }
                }, 200);
            });
        });
    }

    updateUserInfo() {
        // Update user avatar and username in the UI
        const myAvatar = document.getElementById('my-avatar');
        const myUsername = document.getElementById('my-username');
        
        if (myAvatar && myUsername && this.room && this.room.clientId) {
            const peer = this.room.peers[this.room.clientId];
            if (peer) {
                myAvatar.src = peer.avatarUrl || 'default_avatar.png';
                myUsername.textContent = peer.username || 'You';
            }
        }
    }

    handlePresenceUpdate(presence) {
        // Update user list
        const userGroup = document.querySelector('.user-group');
        if (!userGroup) return;

        // Update user count
        const userCountEl = userGroup.querySelector('h3');
        if (userCountEl && this.room && this.room.peers) {
            const count = Object.keys(this.room.peers).length;
            userCountEl.textContent = `ONLINE — ${count}`;
        }

        // Update connected users
        this.updateUserList();

        // Show typing indicators
        if (presence && Object.values(presence).some(p => p.typing)) {
            this.showTypingIndicators(presence);
        }
    }

    showTypingIndicators(presence) {
        // Find or create typing indicator element
        let typingIndicator = document.querySelector('.typing-indicator');
        if (!typingIndicator && this.messageList) {
            typingIndicator = document.createElement('div');
            typingIndicator.className = 'typing-indicator system-message';
            this.messageList.appendChild(typingIndicator);
        }

        if (!typingIndicator || !this.room) return;

        // Get list of typing users
        const typingUsers = Object.entries(presence)
            .filter(([clientId, data]) => data.typing && clientId !== this.room.clientId)
            .map(([clientId]) => this.room.peers[clientId]?.username || 'Someone');

        // Update or remove typing indicator
        if (typingUsers.length > 0) {
            typingIndicator.innerHTML = `<div class="message-text">${typingUsers.join(', ')} ${typingUsers.length === 1 ? 'is' : 'are'} typing...</div>`;
            typingIndicator.style.display = 'block';
        } else {
            typingIndicator.style.display = 'none';
        }
    }

    handleRoomStateUpdate(roomState) {
        // Handle shared game state updates
        if (roomState && roomState.triggerEffect) {
            this.triggerAmbientEffect(roomState.ambientEffect);
        }
    }

    handleUpdateRequests(updateRequest, fromClientId) {
        // Process requests from other players
        if (updateRequest.type === 'damage') {
            this.triggerDamageEffect(updateRequest.amount);
        } else if (updateRequest.type === 'choice') {
            this.handlePlayerChoice(updateRequest.choice, fromClientId);
        }
    }

    handlePlayerJoined(data) {
        // Add system message for player joining
        this.addSystemMessage(`${data.username} has joined the haunted channel...`);

        // Update user list
        this.updateUserList();

        // If we're the host, sync current state
        if (this.isHost()) {
            this.syncGameState();
        }
    }

    handlePlayerLeft(data) {
        // Add system message for player leaving
        this.addSystemMessage(`${data.username} has left the haunted channel...`);

        // Update user list
        this.updateUserList();
    }

    handleChatMessage(data) {
        if (!this.room || data.clientId === this.room.clientId) return; // Skip our own messages

        // Add message to chat if ChatHandler is available
        if (window.chatHandler) {
            window.chatHandler.addRemoteUserMessage(
                data.username, 
                data.message, 
                this.getUserAvatar(data.clientId)
            );
        } else {
            // Fallback method if ChatHandler isn't available
            if (this.messageList) {
                const messageEl = document.createElement('div');
                messageEl.className = 'message';
                messageEl.innerHTML = `
                    <div class="message-avatar">
                        <img src="${this.getUserAvatar(data.clientId)}" alt="User">
                    </div>
                    <div class="message-content">
                        <div class="message-header">
                            <div class="message-author">${data.username}</div>
                            <div class="message-timestamp">Just now</div>
                        </div>
                        <div class="message-text">${this.formatMessage(data.message)}</div>
                    </div>
                `;
                this.messageList.appendChild(messageEl);
                this.messageList.scrollTop = this.messageList.scrollHeight;
            }
        }

        // Randomly trigger horror effects for immersion
        if (Math.random() < afterMessageEffectProbability) {
            setTimeout(() => {
                triggerVisualGlitch();
            }, 1000 + Math.random() * 2000);
        }
    }

    handleHorrorChallengeStarted(data) {
        if (data.clientId !== this.room.clientId) {
            this.addSystemMessage(`${data.username} is facing a horror challenge: "${data.challengeId}"`);
        }
    }

    handleHorrorChallengeCompleted(data) {
        if (data.clientId !== this.room.clientId) {
            const result = data.succeeded ? 'completed' : 'failed';
            this.addSystemMessage(`${data.username} ${result} their horror challenge!`);
        }
    }

    handleBotCommand(command, username) {
        if (command === '!stop') {
            this.addSystemMessage('Command not recognized');
        } else if (command === '!help') {
            this.showBotHelp();
        } else if (command === '!jumpscare') {
            // Easter egg command
            this.triggerJumpscareForAll();
            this.addSystemMessage(`${username} triggered a jumpscare!`);
        } else if (command === '!glitch') {
            // Easter egg command
            triggerVisualGlitch();
            if (this.room) {
                this.room.updateRoomState({
                    ambientEffect: { type: 'visual_glitch' }
                });
            }
            this.addSystemMessage(`${username} caused a reality glitch!`);
        }
    }

    showBotHelp() {
        const commands = [
            "!jumpscare - Trigger a jumpscare for everyone",
            "!glitch - Cause a visual glitch effect",
            "!help - Show this help message"
        ];

        if (this.messageList) {
            const botMessage = document.createElement('div');
            botMessage.className = 'message';
            botMessage.innerHTML = `
                <div class="message-avatar">
                    <img src="default_avatar.png" alt="Hydra">
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <div class="message-author">HauntedBot</div>
                        <div class="message-timestamp">Just now</div>
                    </div>
                    <div class="message-text">
                        <strong>Available Commands:</strong><br>
                        ${commands.join('<br>')}
                    </div>
                </div>
            `;
            this.messageList.appendChild(botMessage);
            this.messageList.scrollTop = this.messageList.scrollHeight;
        }
    }

    triggerRemoteJumpscare(data) {
        // Don't jumpscare ourselves
        if (!this.room || data.clientId === this.room.clientId) return;

        // Call jumpscare function if available
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const staticSound = createStaticSound(audioContext);
        triggerJumpscare(audioContext, staticSound);
    }

    playRemoteSoundEffect(data) {
        // Play sound effect
        if (data.effect === 'static') {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const staticSound = createStaticSound(audioContext);
            playStatic(audioContext, staticSound, data.volume || 0.3);
        }
    }

    sendChatMessage(message) {
        if (!message.trim() || !this.room) return;

        // Check if this is a bot command
        if (message.startsWith('!')) {
            this.handleBotCommand(message, this.getUsername());
        }

        // Add message to our UI
        if (this.messageList) {
            const messageEl = document.createElement('div');
            messageEl.className = 'message';
            messageEl.innerHTML = `
                <div class="message-avatar">
                    <img src="${this.getUserAvatar(this.room.clientId)}" alt="User">
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <div class="message-author">${this.getUsername()}</div>
                        <div class="message-timestamp">Just now</div>
                    </div>
                    <div class="message-text">${this.formatMessage(message)}</div>
                </div>
            `;
            this.messageList.appendChild(messageEl);
            this.messageList.scrollTop = this.messageList.scrollHeight;
        }

        // Broadcast message to others
        this.room.send({
            type: "chat_message",
            message: message,
            clientId: this.room.clientId,
            username: this.getUsername()
        });
    }

    triggerJumpscareForAll() {
        if (!this.room) return;
        
        // Broadcast jumpscare to all
        this.room.send({
            type: "jumpscare",
            clientId: this.room.clientId,
            username: this.getUsername()
        });
    }

    broadcastSoundEffect(effect, volume) {
        if (!this.room) return;
        
        // Broadcast sound effect to all
        this.room.send({
            type: "sound_effect",
            effect: effect,
            volume: volume,
            clientId: this.room.clientId
        });
    }

    syncGameState() {
        // Send current state to all
        if (this.room) {
            this.room.updateRoomState({
                ambientEffect: { type: 'initial_sync' }
            });
        }
    }

    addSystemMessage(text) {
        if (!this.messageList) return;
        
        const systemMsg = document.createElement('div');
        systemMsg.className = 'message system-message';
        systemMsg.innerHTML = `<div class="message-text">${text}</div>`;
        this.messageList.appendChild(systemMsg);
        this.messageList.scrollTop = this.messageList.scrollHeight;
    }

    updateUserList() {
        // Get user list container
        const userList = document.querySelector('.user-list .user-group');
        if (!userList || !this.room || !this.room.peers) return;

        // Clear existing users (except the heading)
        const heading = userList.querySelector('h3');
        userList.innerHTML = '';
        if (heading) {
            userList.appendChild(heading);
        }

        // Update heading with user count
        const count = Object.keys(this.room.peers).length;
        if (heading) {
            heading.textContent = `ONLINE — ${count}`;
        }

        // Add all users
        Object.values(this.room.peers).forEach(peer => {
            const userEl = document.createElement('div');
            userEl.className = 'user online';
            userEl.innerHTML = `
                <div class="user-avatar">
                    <img src="${peer.avatarUrl || 'default_avatar.png'}" alt="User">
                </div>
                <div class="user-name">${peer.username}</div>
            `;
            userList.appendChild(userEl);
        });
    }

    getUserAvatar(clientId) {
        return this.room && this.room.peers && this.room.peers[clientId] ? 
            this.room.peers[clientId].avatarUrl || 'default_avatar.png' : 
            'default_avatar.png';
    }

    getUsername() {
        return this.room && this.room.peers && this.room.clientId ? 
            this.room.peers[this.room.clientId]?.username || 'Unknown User' :
            'Unknown User';
    }

    isHost() {
        if (!this.room || !this.room.peers) return false;
        
        // Simple host determination - lowest client ID is host
        const clientIds = Object.keys(this.room.peers).sort();
        return clientIds.length > 0 && clientIds[0] === this.room.clientId;
    }

    formatMessage(message) {
        // Basic message formatting
        let formatted = message
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');

        // Format URLs
        formatted = formatted.replace(
            /(https?:\/\/[^\s]+)/g,
            '<a href="$1" target="_blank" class="discord-link">$1</a>'
        );

        return formatted;
    }

    triggerAmbientEffect(effect) {
        if (!effect) return;
        
        // Handle different ambient effects
        switch (effect.type) {
            case 'visual_glitch':
                triggerVisualGlitch();
                break;
            case 'static':
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const staticSound = createStaticSound(audioContext);
                playStatic(audioContext, staticSound, effect.intensity || 0.3);
                break;
            case 'screen_shake':
                if (typeof triggerScreenShake === 'function') {
                    triggerScreenShake();
                }
                break;
            case 'blood_effect':
                if (typeof triggerBloodEffect === 'function') {
                    triggerBloodEffect();
                }
                break;
        }
    }

    triggerDamageEffect(amount) {
        // Visual indication of damage
        document.body.style.filter = 'saturate(2) contrast(1.2) brightness(0.8)';
        setTimeout(() => {
            document.body.style.filter = '';
        }, 500);

        // Play damage sound
        this.broadcastSoundEffect('static', 0.4);
    }

    handlePlayerChoice(choice, fromClientId) {
        if (!this.room || !this.room.peers) return;
        
        const username = this.room.peers[fromClientId]?.username || 'Someone';
        this.addSystemMessage(`${username} chose: ${choice}`);

        // Different effects based on choices
        if (choice.includes('investigate')) {
            setTimeout(() => {
                if (Math.random() < investigationJumpscareProbability) {
                    this.triggerJumpscareForAll();
                } else {
                    this.addSystemMessage(`${username} found something unsettling...`);
                    this.triggerAmbientEffect({type: 'visual_glitch'});
                }
            }, 2000);
        } else if (choice.includes('hide')) {
            this.addSystemMessage(`${username} is hiding. The shadows grow deeper...`);
            setTimeout(() => {
                this.triggerAmbientEffect({type: 'static', intensity: 0.2});
            }, 1000);
        }
    }
}

// Helper functions as named exports

const glitchDuration = 500;

const distortionAmount = '5px';

// Global API for triggering effects across clients
window.triggerEffectForAll = (effectType, intensity = 0.5) => {
    // Handle different effect types
    switch(effectType) {
        case 'jumpscare':
            // Trigger local jumpscare
            if (typeof triggerJumpscare === 'function') {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const staticSound = createStaticSound(audioContext);
                triggerJumpscare(audioContext, staticSound);
            }
            
            // Broadcast to others via multiplayer
            if (window.discordMultiplayer) {
                window.discordMultiplayer.triggerJumpscareForAll();
            }
            break;
            
        case 'glitch':
            // Trigger local glitch
            triggerVisualGlitch();
            
            // Broadcast to others via multiplayer
            if (window.discordMultiplayer && window.discordMultiplayer.room) {
                window.discordMultiplayer.room.updateRoomState({
                    ambientEffect: { type: 'visual_glitch' }
                });
            }
            break;
            
        case 'static':
            // Trigger local static
            if (typeof playStatic === 'function') {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const staticSound = createStaticSound(audioContext);
                playStatic(audioContext, staticSound, intensity);
            }
            
            // Broadcast to others via multiplayer
            if (window.discordMultiplayer) {
                window.discordMultiplayer.broadcastSoundEffect('static', intensity);
            }
            break;
            
        case 'shake':
            // NEW: Screen shake effect
            if (typeof triggerScreenShake === 'function') {
                triggerScreenShake();
            }
            
            // Broadcast to others
            if (window.discordMultiplayer && window.discordMultiplayer.room) {
                window.discordMultiplayer.room.updateRoomState({
                    ambientEffect: { type: 'screen_shake' }
                });
            }
            break;
            
        case 'blood':
            // NEW: Blood effect
            if (typeof triggerBloodEffect === 'function') {
                triggerBloodEffect();
            }
            
            // Broadcast to others
            if (window.discordMultiplayer && window.discordMultiplayer.room) {
                window.discordMultiplayer.room.updateRoomState({
                    ambientEffect: { type: 'blood_effect' }
                });
            }
            break;
    }
};

// Initialize the multiplayer functionality
document.addEventListener('DOMContentLoaded', () => {
    const discordMultiplayer = new DiscordMultiplayer();
    window.discordMultiplayer = discordMultiplayer;
});

export { DiscordMultiplayer };