import { createStaticSound, playStatic, triggerVisualGlitch, triggerJumpscare, triggerSubtleGlitch, createParticleEffect, createAdvancedDistortion, triggerScreenShake } from './effects.js';
import HorrorChallenges from './horror-challenges.js';

class GameManager {
    constructor() {
        // Initialize components
        this.chatHandler = window.chatHandler;
        this.lastHauntedMessageTime = 0;
        this.lastEffectTime = 0;
        this.jumpscareTimer = null;
        this.visualGlitchTimer = null;
        this.fearReductionTimer = null;
        
        this.fearLevel = 10;
        
        this.maxFearLevel = 100;
        
        this.fearReductionInterval = 15000;
        
        this.fearReductionAmount = 2;

        this.messageGlitchProbability = 0.7;
        
        this.baseJumpscareProbability = 0.09;
        
        this.channelChangeEffectProbability = 0.6;
        
        // NEW: Sanity system
        this.sanityLevel = 100;
        
        this.sanityDrainRate = 2;
        
        this.hallucinationThreshold = 70;
        
        // NEW: Story progression
        this.totalStoryChapters = 5;
        this.currentStoryChapter = 0;
        this.storyEventsTriggered = [];
        
        // NEW: Atmospheric system
        this.ambientSoundInterval = null;
        this.lightingEffectTimer = null;
        
        this.room = null;
        
        // Initialize horror challenges system
        this.horrorChallenges = null;
        
        // NEW: Enhanced environmental reaction system
        this.collectiveFearThreshold = 150;
        
        this.environmentalIntensityMultiplier = 1.7;
        
        this.presenceAwarenessInterval = 5000;
        
        // NEW: Enhanced feedback systems
        this.lastFearLevel = 0;
        this.lastSanityLevel = 100;
        this.environmentalState = 'normal';
        this.collectiveFearLevel = 0;
        
        // Initialize the game
        this.addFearMeter();
        this.addSanityMeter();
        this.initializeAtmosphericEffects();
        this.exposeAPIs();
        this.initializeEnhancedFeedback();
        this.startPresenceAwareness();
        this.initializeEnvironmentalReactions();
        
        // Execute setup after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.setupEventListeners();
            this.initializeMultiplayer();
            this.initializeHorrorChallenges();
            this.scheduleHauntedMessage();
            this.scheduleRandomEffects();
            this.startSanitySystem();
            this.initializeStoryProgression();
        }, 100);
    }
    
    initializeHorrorChallenges() {
        // Initialize horror challenges after everything else is set up
        import('./horror-challenges.js').then((module) => {
            this.horrorChallenges = new module.default(this);
            if (this.room) {
                this.horrorChallenges.setRoom(this.room);
                this.horrorChallenges.startRandomChallenges();
            }
        }).catch(err => {
            console.error('Failed to load horror challenges:', err);
        });
    }
    
    initializeMultiplayer() {
        if (typeof WebsimSocket !== 'undefined') {
            try {
                this.room = new WebsimSocket();
                this.room.initialize().then(() => {
                    console.log('Multiplayer initialized, client ID:', this.room.clientId);
                    
                    // Subscribe to room state
                    this.room.subscribeRoomState((roomState) => {
                        this.handleRoomStateUpdate(roomState);
                    });
                    
                    // Subscribe to presence
                    this.room.subscribePresence((presence) => {
                        this.handlePresenceUpdate(presence);
                    });
                    
                    // Subscribe to presence update requests
                    this.room.subscribePresenceUpdateRequests((updateRequest, fromClientId) => {
                        this.handleUpdateRequest(updateRequest, fromClientId);
                    });
                    
                    // Set up message handling
                    this.room.onmessage = (event) => {
                        this.handleRoomMessage(event);
                    };
                    
                    // Initialize player presence
                    this.room.updatePresence({
                        fearLevel: 0,
                        typing: false
                    });
                    
                    // Send joined message
                    if (this.chatHandler) {
                        this.chatHandler.addSystemMessage('You have joined the haunted channel...');
                    }
                    
                    this.room.send({
                        type: 'player_joined',
                        message: `A new soul has entered the haunted channel...`,
                        clientId: this.room.clientId,
                        username: this.getUsername()
                    });
                    
                    // Update user list
                    this.updateUserList();
                    
                    // Connect room to chat handler
                    if (this.chatHandler) {
                        this.chatHandler.setRoom(this.room);
                    }
                    
                    // Set the room for horror challenges when they're ready
                    if (this.horrorChallenges) {
                        this.horrorChallenges.setRoom(this.room);
                        this.horrorChallenges.startRandomChallenges();
                    }
                    
                }).catch(err => {
                    console.error('Failed to initialize multiplayer:', err);
                });
            } catch (error) {
                console.error('Error setting up multiplayer:', error);
            }
        }
    }

    handleRoomStateUpdate(roomState) {
        if (roomState && roomState.hauntedMessage) {
            // Display the haunted message if it's new
            if (roomState.hauntedMessageTimestamp && 
                roomState.hauntedMessageTimestamp > this.lastHauntedMessageTime) {
                if (this.chatHandler) {
                    this.chatHandler.addRemoteUserMessage(
                        "Stranger", 
                        roomState.hauntedMessage, 
                        "default_avatar.png"
                    );
                }
                this.lastHauntedMessageTime = roomState.hauntedMessageTimestamp;
            }
        }
        
        if (roomState && roomState.triggerEffect) {
            // Trigger horror effect if requested
            if (roomState.effectTimestamp && 
                roomState.effectTimestamp > this.lastEffectTime) {
                switch (roomState.triggerEffect) {
                    case 'visualGlitch':
                        triggerVisualGlitch();
                        break;
                    case 'static':
                        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                        const staticSound = createStaticSound(audioContext);
                        playStatic(audioContext, staticSound, 0.3);
                        break;
                    case 'jumpscare':
                        this.triggerJumpscareEvent();
                        break;
                }
                this.lastEffectTime = roomState.effectTimestamp;
            }
        }
    }

    handlePresenceUpdate(presence) {
        // Update user list with new presence data
        this.updateUserList();
        
        // Handle typing indicators
        this.updateTypingIndicators(presence);
    }
    
    handleUpdateRequest(updateRequest, fromClientId) {
        if (updateRequest.type === 'increaseFear') {
            const currentFearLevel = this.fearLevel;
            
            const defaultFearIncrease = 10;
            
            this.increaseFearLevel(updateRequest.amount || defaultFearIncrease);
            
            // Acknowledge the fear increase
            this.room.updatePresence({
                fearLevel: this.fearLevel
            });
            
            // Maybe trigger a visible effect based on fear
            const fearEffectThreshold = 50;
            
            if (this.fearLevel > fearEffectThreshold && currentFearLevel <= fearEffectThreshold) {
                triggerVisualGlitch();
            }
        }
    }
    
    handleRoomMessage(event) {
        const data = event.data;
        
        switch (data.type) {
            case 'connected':
                console.log(`Client connected: ${data.clientId}`);
                this.updateUserList();
                break;
                
            case 'disconnected':
                console.log(`Client disconnected: ${data.clientId}`);
                if (this.chatHandler) {
                    this.chatHandler.addSystemMessage(`${data.username || 'Someone'} has left the haunted channel...`);
                }
                this.updateUserList();
                break;
                
            case 'player_joined':
                if (data.clientId !== this.room.clientId) {
                    if (this.chatHandler) {
                        this.chatHandler.addSystemMessage(data.message || `${data.username} has joined the haunted channel...`);
                    }
                }
                break;
                
            case 'trigger_effect':
                if (data.clientId !== this.room.clientId) {
                    switch (data.effect) {
                        case 'glitch':
                            triggerVisualGlitch();
                            break;
                        case 'static':
                            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                            const staticSound = createStaticSound(audioContext);
                            playStatic(audioContext, staticSound, data.intensity || 0.3);
                            break;
                        case 'jumpscare':
                            this.triggerJumpscareEvent();
                            
                            const jumpscareFearIncrease = 29;
                            
                            this.increaseFearLevel(jumpscareFearIncrease);
                            break;
                    }
                }
                break;
                
            case 'chat_message':
                if (data.clientId !== this.room.clientId) {
                    if (this.chatHandler) {
                        this.chatHandler.addRemoteUserMessage(
                            data.username, 
                            data.message, 
                            this.getUserAvatar(data.clientId)
                        );
                    }
                    
                    // Small chance of triggering an effect after someone else's message
                    const messageEffectProbability = 0.3;
                    
                    if (Math.random() < messageEffectProbability) {
                        const minEffectDelay = 2000;
                        const maxEffectDelay = 5000;
                        
                        setTimeout(() => {
                            this.triggerRandomHorrorEffect();
                        }, minEffectDelay + Math.random() * (maxEffectDelay - minEffectDelay));
                    }
                }
                break;
        }
    }
    
    setupEventListeners() {
        // Listen for rare jump scare probability on document interactions
        const interactionJumpscareProbability = 0.0009;
        
        document.addEventListener('click', () => {
            if (Math.random() < interactionJumpscareProbability) {
                this.triggerRandomHorrorEffect();
            }
        });
        
        // Listen for user inactivity
        let inactivityTimer;
        const handleActivity = () => {
            clearTimeout(inactivityTimer);
            
            const inactivityThreshold = 180000; // 3 minutes
            
            inactivityTimer = setTimeout(() => {
                this.addHauntedMessage();
                this.decreaseSanity(5); // NEW: Inactivity affects sanity
            }, inactivityThreshold);
        };
        
        document.addEventListener('mousemove', handleActivity);
        document.addEventListener('keypress', handleActivity);
        
        // Dark ambience effect on channel changes - Fixed to check if channels exist
        const checkChannels = () => {
            const channels = document.querySelectorAll('.channel');
            if (channels && channels.length > 0) {
                channels.forEach(channel => {
                    if (channel.addEventListener) { // Safety check
                        channel.addEventListener('click', () => {
                            if (Math.random() < this.channelChangeEffectProbability) {
                                this.triggerAmbientEffect();
                            }
                            // NEW: Channel switching can trigger story events
                            this.checkStoryTriggers('channel_switch');
                        });
                    }
                });
            } else {
                // Retry after a short delay if channels aren't loaded yet
                setTimeout(checkChannels, 500);
            }
        };
        
        checkChannels();
        
        // NEW: Add window focus/blur events for immersion
        window.addEventListener('blur', () => {
            this.sanityDrainMultiplier = 2.0;
            this.triggerSubtleEffect();
        });
        
        window.addEventListener('focus', () => {
            this.sanityDrainMultiplier = 1.0;
            // Chance of jumpscare when returning to window
            if (Math.random() < 0.15 && this.sanityLevel < 60) {
                setTimeout(() => this.triggerJumpscareEvent(), 1000);
            }
        });
    }
    
    scheduleHauntedMessage() {
        const now = Date.now();
        // Only schedule if more than 10 seconds since last message
        const minTimeBetweenMessages = 9975;
        
        if (now - this.lastHauntedMessageTime > minTimeBetweenMessages) {
            const minMessageDelay = 11000;
            const maxMessageDelay = 45000;
            
            const delay = minMessageDelay + Math.random() * (maxMessageDelay - minMessageDelay);
            setTimeout(() => this.addHauntedMessage(), delay);
            this.lastHauntedMessageTime = now;
        }
    }
    
    addHauntedMessage() {
        const messages = [
            "I can see you...",
            "Don't look behind you...",
            "Did you hear that?",
            "You're not alone...",
            "It's watching you...",
            "They're coming for you...",
            "Help me... I'm trapped...",
            "The darkness is growing...",
            "Never sleep again...",
            "There's someone in the room with you...",
            "Your time is running out...",
            "Can you feel it breathing down your neck?",
            "The shadows are moving...",
            "Why did you come here?",
            "You shouldn't have played this...",
            "It knows where you live...",
            "I'm hiding in your walls...",
            "They can hear your thoughts...",
            "Something terrible is about to happen...",
            "Do you remember what you did?",
            "I've been watching you for days...",
            "This message isn't real...",
            "We've met before, haven't we?",
            "Look away from the screen now...",
            "They're standing right behind you...",
            "I never left... I've been here all along.",
            "The walls are whispering your name.",
            "Every mirror is a doorway.",
            "You locked the door... but did you check under the bed?",
            "They only come when the lights go out.",
            "You can scream, but no one will hear you.",
            "The footsteps are getting closer.",
            "It's not your reflection.",
            "The phone rang, but no one was there... again.",
            "You thought it was just a dream.",
            "The silence is watching.",
            "You left the window open...",
            "The eyes in the painting moved.",
            "It's waiting for you to fall asleep.",
            "You were warned not to come here."
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        
        if (this.chatHandler) {
            this.chatHandler.addRemoteUserMessage("Stranger", randomMessage, "default_avatar.png");
        }
        
        // If multiplayer is active, share this message with other players
        if (this.room) {
            this.room.updateRoomState({
                hauntedMessage: randomMessage,
                hauntedMessageTimestamp: Date.now()
            });
        }
        
        // Randomly schedule next message
        this.scheduleHauntedMessage();
        
        // Occasionally trigger visual glitch
        if (Math.random() < this.messageGlitchProbability) {
            triggerVisualGlitch();
            
            // If multiplayer, sometimes trigger for others too
            if (this.room && Math.random() < 0.5) {
                this.room.updateRoomState({
                    triggerEffect: 'visualGlitch',
                    effectTimestamp: Date.now()
                });
            }
        }
        
        // Increase fear level slightly
        const messageBaseFearIncrease = 8;
        
        this.increaseFearLevel(messageBaseFearIncrease);
    }
    
    scheduleRandomEffects() {
        // Random jumpscares with very low probability
        const jumpscareCheckInterval = 60000; // 1 minute
        
        this.jumpscareTimer = setInterval(() => {
            if (Math.random() < this.baseJumpscareProbability) {
                this.triggerJumpscareEvent();
            }
        }, jumpscareCheckInterval);
        
        // Random visual glitches
        const glitchCheckInterval = 25000; // 25 seconds
        
        const baseGlitchProbability = 0.33;
        
        this.visualGlitchTimer = setInterval(() => {
            if (Math.random() < baseGlitchProbability) {
                triggerVisualGlitch();
            } else if (Math.random() < 0.3) {
                // Sometimes trigger subtle glitches
                triggerSubtleGlitch();
            }
        }, glitchCheckInterval);
        
        // Add subtle ambient effects
        const subtleEffectInterval = 20000;
        
        setInterval(() => {
            const subtleEffectProbability = 0.7;
            
            if (Math.random() < subtleEffectProbability && this.fearLevel > 20) {
                this.triggerSubtleAmbientEffect();
            }
        }, subtleEffectInterval);
    }
    
    triggerSubtleAmbientEffect() {
        // Very subtle visual changes
        const messages = document.querySelectorAll('.message');
        if (messages.length) {
            // Select random message to glitch
            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            randomMessage.style.animation = 'flicker 2s ease-in-out';
            
            // Reset animation after a delay
            setTimeout(() => {
                randomMessage.style.animation = '';
            }, 2000);
        }
        
        // Subtle sound
        if (Math.random() < 0.5) {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const staticSound = createStaticSound(audioContext);
            playStatic(audioContext, staticSound, 0.05);
        }
    }
    
    triggerRandomHorrorEffect() {
        const effects = [
            () => triggerVisualGlitch(),
            () => this.addHauntedMessage(),
            () => {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const staticSound = createStaticSound(audioContext);
                playStatic(audioContext, staticSound, 0.1 + Math.random() * 0.2);
            },
            () => this.triggerAmbientEffect()
        ];
        
        // Choose a random effect
        const randomEffect = effects[Math.floor(Math.random() * effects.length)];
        randomEffect();
        
        // If multiplayer, occasionally share the effect
        const shareEffectProbability = 0.5;
        
        if (this.room && Math.random() < shareEffectProbability) {
            let effectType = 'visualGlitch';
            if (randomEffect === effects[2]) effectType = 'static';
            
            this.room.updateRoomState({
                triggerEffect: effectType,
                effectTimestamp: Date.now()
            });
        }
        
        // Increase fear level
        const minFearIncrease = 1;
        const maxFearIncrease = 5;
        
        this.increaseFearLevel(Math.floor(Math.random() * (maxFearIncrease - minFearIncrease + 1)) + minFearIncrease);
    }
    
    triggerJumpscareEvent() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const staticSound = createStaticSound(audioContext);
        triggerJumpscare(audioContext, staticSound);
        
        // Broadcast to other players if multiplayer enabled
        if (this.room) {
            this.room.send({
                type: 'trigger_effect',
                effect: 'jumpscare',
                clientId: this.room.clientId,
                username: this.getUsername()
            });
        }
        
        // Significantly increase fear level
        const jumpscareFearIncrease = 30;
        
        this.increaseFearLevel(jumpscareFearIncrease);
    }
    
    triggerAmbientEffect() {
        // Create ambient sound by playing very quiet static
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const staticSound = createStaticSound(audioContext);
        
        const ambientVolume = 0.05;
        
        playStatic(audioContext, staticSound, ambientVolume);
        
        // Visual effect
        document.body.style.filter = 'brightness(0.9) contrast(1.1)';
        setTimeout(() => {
            document.body.style.filter = '';
        }, 2000);
        
        // Add mysterious message with low probability
        const ambientMessageProbability = 0.5;
        
        if (Math.random() < ambientMessageProbability) {
            setTimeout(() => {
                if (this.chatHandler) {
                    this.chatHandler.addSystemMessage("Something is watching you...");
                }
            }, 1500);
        }
    }
    
    // NEW: Enhanced visual effects
    createFakeMessage() {
        if (!this.chatHandler) return;
        
        const fakeMessages = [
            "Did you see that?",
            "Someone's behind you...",
            "I'm in your room",
            "You can't escape",
            "This isn't real"
        ];
        
        const fakeMessage = fakeMessages[Math.floor(Math.random() * fakeMessages.length)];
        this.chatHandler.addRemoteUserMessage("You", fakeMessage, "default_avatar.png");
        
        // Remove the message after a short time to make it seem like a hallucination
        setTimeout(() => {
            const messages = document.querySelectorAll('.message');
            if (messages.length > 0) {
                const lastMessage = messages[messages.length - 1];
                lastMessage.style.opacity = '0.3';
                lastMessage.style.filter = 'blur(2px)';
            }
        }, 3000);
    }
    
    createShadowFigure() {
        const shadow = document.createElement('div');
        shadow.style.cssText = `
            position: fixed;
            width: 60px;
            height: 120px;
            background: rgba(0, 0, 0, 0.8);
            right: -60px;
            top: 50%;
            transform: translateY(-50%);
            z-index: 9999;
            border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
            transition: right 2s ease-in-out;
            pointer-events: none;
        `;
        
        document.body.appendChild(shadow);
        
        // Move shadow across screen
        setTimeout(() => {
            shadow.style.right = 'calc(100vw + 60px)';
        }, 100);
        
        // Remove shadow
        setTimeout(() => {
            if (shadow.parentNode) {
                shadow.parentNode.removeChild(shadow);
            }
        }, 3000);
    }
    
    triggerVisualDistortion() {
        const distortionIntensity = 4;
        
        document.body.style.filter = `blur(${distortionIntensity}px) contrast(2) saturate(0.5)`;
        document.body.style.transform = `skew(${Math.random() * 2 - 1}deg, ${Math.random() * 2 - 1}deg)`;
        
        setTimeout(() => {
            document.body.style.filter = '';
            document.body.style.transform = '';
        }, 2000);
    }
    
    createWhisperEffect() {
        const whispers = [
            "help me",
            "behind you",
            "don't look",
            "it sees you",
            "run away"
        ];
        
        const whisper = whispers[Math.floor(Math.random() * whispers.length)];
        
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(whisper);
            utterance.volume = 0.1;
            utterance.rate = 0.5;
            utterance.pitch = 0.3;
            
            window.speechSynthesis.speak(utterance);
        }
    }
    
    // NEW: Enhanced audio effects
    playWhisperSound() {
        this.playTone(100, 0.05, 2000);
    }
    
    playCreakingSound() {
        this.playTone(150, 0.08, 1500);
    }
    
    playDistantFootsteps() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.playTone(80, 0.06, 200);
            }, i * 600);
        }
    }
    
    playStaticBurst() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const staticSound = createStaticSound(audioContext);
        playStatic(audioContext, staticSound, 0.1);
    }
    
    // NEW: Enhanced lighting effects
    flickerLights() {
        const flickerCount = 6;
        
        const flickerSpeed = 150;
        
        for (let i = 0; i < flickerCount; i++) {
            setTimeout(() => {
                document.body.style.filter = i % 2 === 0 ? 'brightness(0.3)' : 'brightness(1.2)';
            }, i * flickerSpeed);
        }
        
        setTimeout(() => {
            document.body.style.filter = '';
        }, flickerCount * flickerSpeed);
    }
    
    dimLights() {
        document.body.style.filter = 'brightness(0.6) contrast(1.3)';
        
        const dimDuration = 5000;
        
        setTimeout(() => {
            document.body.style.filter = '';
        }, dimDuration);
    }
    
    createShadowMovement() {
        const shadowOverlay = document.createElement('div');
        shadowOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(45deg, transparent 30%, rgba(0,0,0,0.3) 50%, transparent 70%);
            pointer-events: none;
            z-index: 8888;
            animation: shadowMove 4s ease-in-out;
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shadowMove {
                0% { transform: translateX(-100%); }
                50% { transform: translateX(0%); }
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(shadowOverlay);
        
        setTimeout(() => {
            if (shadowOverlay.parentNode) shadowOverlay.parentNode.removeChild(shadowOverlay);
            if (style.parentNode) style.parentNode.removeChild(style);
        }, 4000);
    }
    
    // NEW: Story event handlers
    triggerWelcomeEvent() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("Welcome to the void... You should not have come here...");
        }
        this.decreaseSanity(5);
    }
    
    triggerFirstContactEvent() {
        if (this.chatHandler) {
            this.chatHandler.addRemoteUserMessage("Entity", "I've been waiting for you...", "default_avatar.png");
        }
        this.triggerVisualGlitch();
        this.decreaseSanity(10);
    }
    
    triggerSanityBreakEvent() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("Reality begins to fracture around you...");
        }
        this.createWhisperEffect();
        this.triggerVisualDistortion();
    }
    
    triggerMultiplayerEvent() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("You are not alone in this nightmare...");
        }
        this.increaseSanity(10); // Multiplayer provides some comfort
    }
    
    triggerFinalRevelationEvent() {
        if (this.chatHandler) {
            this.chatHandler.addRemoteUserMessage("The Truth", "You were never meant to leave...", "default_avatar.png");
        }
        this.triggerJumpscareEvent();
        this.createShadowFigure();
    }
    
    triggerSubtleEffect() {
        const effects = [
            () => this.createWhisperEffect(),
            () => triggerSubtleGlitch(),
            () => this.playAmbientSound()
        ];
        
        const randomEffect = effects[Math.floor(Math.random() * effects.length)];
        randomEffect();
    }
    
    // NEW: Story progression system
    initializeStoryProgression() {
        this.storyEvents = [
            {
                id: 'welcome',
                triggers: ['time_elapsed'],
                timeDelay: 30000,
                execute: () => this.triggerWelcomeEvent()
            },
            {
                id: 'first_contact',
                triggers: ['fear_threshold'],
                fearThreshold: 30,
                execute: () => this.triggerFirstContactEvent()
            },
            {
                id: 'sanity_break',
                triggers: ['sanity_threshold'],
                sanityThreshold: 50,
                execute: () => this.triggerSanityBreakEvent()
            },
            {
                id: 'multiplayer_discovery',
                triggers: ['multiplayer_join'],
                execute: () => this.triggerMultiplayerEvent()
            },
            {
                id: 'final_revelation',
                triggers: ['fear_threshold', 'sanity_threshold'],
                fearThreshold: 80,
                sanityThreshold: 20,
                execute: () => this.triggerFinalRevelationEvent()
            }
        ];
        
        // Start checking for story triggers
        setInterval(() => this.checkStoryTriggers(), 5000);
    }
    
    checkStoryTriggers(triggerType = 'automatic') {
        this.storyEvents.forEach(event => {
            if (this.storyEventsTriggered.includes(event.id)) return;
            
            let shouldTrigger = false;
            
            if (event.triggers.includes('fear_threshold') && this.fearLevel >= event.fearThreshold) {
                shouldTrigger = true;
            }
            
            if (event.triggers.includes('sanity_threshold') && this.sanityLevel <= event.sanityThreshold) {
                shouldTrigger = true;
            }
            
            if (event.triggers.includes('time_elapsed') && event.timeDelay) {
                setTimeout(() => {
                    if (!this.storyEventsTriggered.includes(event.id)) {
                        this.executeStoryEvent(event);
                    }
                }, event.timeDelay);
                return;
            }
            
            if (shouldTrigger) {
                this.executeStoryEvent(event);
            }
        });
    }
    
    executeStoryEvent(event) {
        this.storyEventsTriggered.push(event.id);
        event.execute();
        this.currentStoryChapter++;
    }
    
    // NEW: Enhanced challenge completion feedback
    notifyHorrorChallenge(challenge) {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage(`Horror Challenge: "${challenge.name}" has appeared! ${challenge.description}`);
        }
        
        // NEW: Challenges can restore sanity on success
        const originalEndChallenge = challenge.endChallenge;
        challenge.endChallenge = (succeeded) => {
            if (succeeded) {
                this.increaseSanity(15);
            } else {
                this.decreaseSanity(10);
            }
            if (originalEndChallenge) {
                originalEndChallenge(succeeded);
            }
        };
        
        // Add enhanced visual feedback for challenge appearance
        const challengeElements = document.querySelectorAll('.horror-challenge');
        if (challengeElements.length > 0) {
            const rect = challengeElements[0].getBoundingClientRect();
            createParticleEffect('challenge', rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
        }
        
        createAdvancedDistortion(1.5);
    }
    
    addFearMeter() {
        const fearMeter = document.createElement('div');
        fearMeter.className = 'fear-meter';
        fearMeter.innerHTML = '<div class="fear-level"></div>';
        
        document.body.appendChild(fearMeter);
        
        // Show fear meter when fear level rises
        this.updateFearMeter();
    }
    
    updateFearMeter() {
        const fearMeter = document.querySelector('.fear-meter');
        const fearLevel = document.querySelector('.fear-level');
        
        if (!fearMeter || !fearLevel) return;
        
        if (this.fearLevel > 0) {
            fearMeter.style.display = 'block';
            fearLevel.style.width = `${this.fearLevel}%`;
        } else {
            fearMeter.style.display = 'none';
        }
    }
    
    increaseFearLevel(amount) {
        this.fearLevel = Math.min(this.maxFearLevel, this.fearLevel + amount);
        this.updateFearMeter();
        
        // If multiplayer, update our presence
        if (this.room) {
            this.room.updatePresence({
                fearLevel: this.fearLevel
            });
        }
        
        // If fear level is high, trigger more effects
        if (this.fearLevel > 75) {
            // Higher fear levels increase the chance of jumpscares
            const highFearJumpscareProbability = 0.2;
            
            if (Math.random() < highFearJumpscareProbability) {
                setTimeout(() => {
                    this.triggerJumpscareEvent();
                }, 5000 + Math.random() * 10000);
            }
        }
        
        // Gradually reduce fear over time
        clearTimeout(this.fearReductionTimer);
        
        const fearReductionDelay = 30000; // 30 seconds
        
        this.fearReductionTimer = setTimeout(() => {
            this.reduceFearLevel();
        }, fearReductionDelay);
    }
    
    decreaseFearLevel(amount) {
        this.fearLevel = Math.max(0, this.fearLevel - amount);
        this.updateFearMeter();
        
        // Update presence if multiplayer
        if (this.room) {
            this.room.updatePresence({
                fearLevel: this.fearLevel
            });
        }
    }
    
    reduceFearLevel() {
        if (this.fearLevel > 0) {
            this.fearLevel = Math.max(0, this.fearLevel - this.fearReductionAmount);
            this.updateFearMeter();
            
            // Update presence if multiplayer
            if (this.room) {
                this.room.updatePresence({
                    fearLevel: this.fearLevel
                });
            }
            
            // Continue reducing fear if still above 0
            if (this.fearLevel > 0) {
                this.fearReductionTimer = setTimeout(() => {
                    this.reduceFearLevel();
                }, this.fearReductionInterval);
            }
        }
    }
    
    // NEW: Sanity system methods
    addSanityMeter() {
        const sanityMeter = document.createElement('div');
        sanityMeter.className = 'sanity-meter';
        sanityMeter.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 10px;
            width: 150px;
            height: 10px;
            background: rgba(0, 0, 0, 0.5);
            border-radius: 5px;
            overflow: hidden;
            display: block;
            z-index: 10000;
            border: 1px solid #333;
        `;
        
        sanityMeter.innerHTML = '<div class="sanity-level" style="height: 100%; width: 100%; background: linear-gradient(90deg, #4a90e2, #7289da); transition: width 0.5s ease;"></div>';
        
        document.body.appendChild(sanityMeter);
        this.updateSanityMeter();
    }
    
    updateSanityMeter() {
        const sanityLevel = document.querySelector('.sanity-level');
        if (!sanityLevel) return;
        
        sanityLevel.style.width = `${this.sanityLevel}%`;
        
        // Change color based on sanity level
        if (this.sanityLevel < 30) {
            sanityLevel.style.background = 'linear-gradient(90deg, #f04747, #8b0000)';
        } else if (this.sanityLevel < 60) {
            sanityLevel.style.background = 'linear-gradient(90deg, #faa61a, #f04747)';
        } else {
            sanityLevel.style.background = 'linear-gradient(90deg, #4a90e2, #7289da)';
        }
    }
    
    startSanitySystem() {
        this.sanityDrainMultiplier = 1.0;
        
        const sanityInterval = 30000; // 30 seconds
        
        setInterval(() => {
            const drainAmount = (this.sanityDrainRate * this.sanityDrainMultiplier);
            this.decreaseSanity(drainAmount);
            
            // Trigger effects based on sanity level
            if (this.sanityLevel < this.hallucinationThreshold) {
                this.triggerHallucination();
            }
        }, sanityInterval);
    }
    
    decreaseSanity(amount) {
        this.sanityLevel = Math.max(0, this.sanityLevel - amount);
        this.updateSanityMeter();
        
        if (this.room) {
            this.room.updatePresence({ sanityLevel: this.sanityLevel });
        }
        
        // Trigger effects at critical sanity levels
        if (this.sanityLevel <= 20 && Math.random() < 0.4) {
            this.triggerCriticalSanityEvent();
        }
    }
    
    increaseSanity(amount) {
        this.sanityLevel = Math.min(100, this.sanityLevel + amount);
        this.updateSanityMeter();
        
        if (this.room) {
            this.room.updatePresence({ sanityLevel: this.sanityLevel });
        }
    }
    
    triggerHallucination() {
        const hallucinationProbability = 0.6;
        
        if (Math.random() < hallucinationProbability) {
            const hallucinations = [
                () => this.createFakeMessage(),
                () => this.createShadowFigure(),
                () => this.triggerVisualDistortion(),
                () => this.createWhisperEffect()
            ];
            
            const randomHallucination = hallucinations[Math.floor(Math.random() * hallucinations.length)];
            randomHallucination();
        }
    }
    
    triggerCriticalSanityEvent() {
        this.increaseFearLevel(15);
        
        this.triggerJumpscareEvent();
        
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("Your mind is fracturing... reality becomes unclear...");
        }
        
        // Visual breakdown effect
        document.body.style.filter = 'saturate(0.3) contrast(1.8) brightness(0.6) hue-rotate(180deg)';
        setTimeout(() => {
            document.body.style.filter = '';
        }, 3000);
    }
    
    // NEW: Atmospheric effects system
    initializeAtmosphericEffects() {
        this.startAmbientSounds();
        this.startDynamicLighting();
        this.addBreathingEffect();
    }
    
    startAmbientSounds() {
        const minInterval = 45000;
        const maxInterval = 120000;
        
        const scheduleAmbientSound = () => {
            const delay = minInterval + Math.random() * (maxInterval - minInterval);
            
            setTimeout(() => {
                this.playAmbientSound();
                scheduleAmbientSound();
            }, delay);
        };
        
        scheduleAmbientSound();
    }
    
    playAmbientSound() {
        const ambientSounds = [
            () => this.playWhisperSound(),
            () => this.playCreakingSound(),
            () => this.playDistantFootsteps(),
            () => this.playStaticBurst()
        ];
        
        if (Math.random() < 0.6) {
            const randomSound = ambientSounds[Math.floor(Math.random() * ambientSounds.length)];
            randomSound();
        }
    }
    
    startDynamicLighting() {
        const lightingInterval = 60000;
        
        this.lightingEffectTimer = setInterval(() => {
            if (this.sanityLevel < 70) {
                this.triggerLightingEffect();
            }
        }, lightingInterval);
    }
    
    triggerLightingEffect() {
        const effects = [
            () => this.flickerLights(),
            () => this.dimLights(),
            () => this.createShadowMovement()
        ];
        
        const randomEffect = effects[Math.floor(Math.random() * effects.length)];
        randomEffect();
    }
    
    addBreathingEffect() {
        const breathingIntensity = 0.03;
        
        let breathPhase = 0;
        setInterval(() => {
            breathPhase += 0.1;
            const breathEffect = Math.sin(breathPhase) * breathingIntensity;
            document.body.style.transform = `scale(${1 + breathEffect})`;
        }, 100);
    }
    
    updateUserList() {
        if (!this.room || !this.room.peers) return;
        
        const userGroup = document.querySelector('.user-group');
        if (!userGroup) return;
        
        // Update header count
        const userCount = Object.keys(this.room.peers).length;
        const countEl = userGroup.querySelector('h3');
        if (countEl) {
            countEl.textContent = `ONLINE — ${userCount}`;
        }
        
        // Clear existing users except header
        while (userGroup.children.length > 1) {
            userGroup.removeChild(userGroup.lastChild);
        }
        
        // Add all users
        Object.entries(this.room.peers).forEach(([clientId, peer]) => {
            const userEl = document.createElement('div');
            userEl.className = 'user online';
            
            userEl.innerHTML = `
                <div class="user-avatar">
                    <img src="${peer.avatarUrl || 'default_avatar.png'}" alt="User">
                </div>
                <div class="user-name">${peer.username || 'Anonymous'}</div>
            `;
            userGroup.appendChild(userEl);
        });
    }
    
    updateTypingIndicators(presence) {
        if (!presence) return;
        
        // Check who's typing
        const typingUsers = Object.entries(presence)
            .filter(([clientId, data]) => data.typing && clientId !== this.room.clientId)
            .map(([clientId]) => this.room.peers[clientId]?.username || 'Someone');
        
        // Find or create typing indicator
        let typingIndicator = document.querySelector('.typing-indicator');
        if (!typingIndicator) {
            typingIndicator = document.createElement('div');
            typingIndicator.className = 'typing-indicator system-message';
            const messageList = document.querySelector('.message-list');
            if (messageList) {
                messageList.appendChild(typingIndicator);
            }
        }
        
        // Update or hide indicator
        if (typingUsers.length > 0) {
            typingIndicator.innerHTML = `<div class="message-text">${typingUsers.join(', ')} ${typingUsers.length === 1 ? 'is' : 'are'} typing...</div>`;
            typingIndicator.style.display = 'block';
        } else {
            typingIndicator.style.display = 'none';
        }
    }
    
    getUsername() {
        return this.room ? 
            this.room.peers[this.room.clientId]?.username || 'You' : 
            'You';
    }
    
    getUserAvatar(clientId) {
        return this.room && clientId ? 
            this.room.peers[clientId]?.avatarUrl || 'default_avatar.png' : 
            'default_avatar.png';
    }
    
    exposeAPIs() {
        // Expose functions for multiplayer integration
        window.gameManager = this;
        
        // Control functions for other scripts
        window.triggerJumpscareForAll = () => {
            this.triggerJumpscareEvent();
            return true;
        };
        
        window.triggerVisualGlitchForAll = () => {
            triggerVisualGlitch();
            if (this.room) {
                this.room.updateRoomState({
                    triggerEffect: 'visualGlitch',
                    effectTimestamp: Date.now()
                });
                return true;
            }
            return false;
        };
        
        window.triggerEffectForAll = (effectType, intensity) => {
            if (this.room) {
                this.room.send({
                    type: 'trigger_effect',
                    effect: effectType,
                    intensity: intensity,
                    clientId: this.room.clientId,
                    username: this.getUsername()
                });
                return true;
            }
            return false;
        };
        
        window.increasePeerFear = (clientId, amount) => {
            if (this.room) {
                this.room.requestPresenceUpdate(clientId, {
                    type: 'increaseFear',
                    amount: amount
                });
                return true;
            }
            return false;
        };
    }
    
    // NEW: Add missing playTone method
    playTone(frequency, volume = 0.3, duration = 200) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.value = volume;
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.start();
            
            setTimeout(() => {
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
                setTimeout(() => {
                    oscillator.stop();
                }, 100);
            }, duration);
        } catch (error) {
            console.error('Error playing tone:', error);
        }
    }
    
    // NEW: Enhanced feedback system initialization
    initializeEnhancedFeedback() {
        // Visual feedback for fear changes
        this.setupFearLevelFeedback();
        
        // Enhanced sanity change feedback
        this.setupSanityLevelFeedback();
        
        // Multiplayer presence feedback
        this.setupPresenceFeedback();
        
        // NEW: Enhanced atmospheric responsiveness
        this.setupAtmosphericResponsiveness();
        
        // NEW: Enhanced UI polish integration
        this.setupUIPolishSystems();
    }
    
    setupFearLevelFeedback() {
        // Override the original increaseFearLevel to add enhanced feedback
        const originalIncreaseFear = this.increaseFearLevel.bind(this);
        this.increaseFearLevel = (amount) => {
            const oldLevel = this.fearLevel;
            originalIncreaseFear(amount);
            
            // Create particle effect at fear meter location
            if (this.fearLevel > oldLevel) {
                const fearMeter = document.querySelector('.fear-meter');
                if (fearMeter && typeof createParticleEffect === 'function') {
                    const rect = fearMeter.getBoundingClientRect();
                    createParticleEffect('fear', rect.right, rect.top, Math.min(amount, 15));
                }
                
                /* @tweakable threshold for screen shake effect */
                const shakeThreshold = 33;
                
                if (amount >= shakeThreshold && typeof triggerScreenShake === 'function') {
                    triggerScreenShake();
                }
                
                /* @tweakable threshold for visual distortion effect */
                const distortionThreshold = 25;
                
                if (amount >= distortionThreshold && typeof createAdvancedDistortion === 'function') {
                    createAdvancedDistortion(amount / 50);
                }
            }
        };
        
        const originalDecreaseFear = this.decreaseFearLevel.bind(this);
        this.decreaseFearLevel = (amount) => {
            const oldLevel = this.fearLevel;
            originalDecreaseFear(amount);
            
            // Create positive particle effect
            if (this.fearLevel < oldLevel) {
                const fearMeter = document.querySelector('.fear-meter');
                if (fearMeter && typeof createParticleEffect === 'function') {
                    const rect = fearMeter.getBoundingClientRect();
                    createParticleEffect('sanity', rect.right, rect.top, Math.min(amount, 10));
                }
            }
        };
    }
    
    setupSanityLevelFeedback() {
        const originalDecreaseSanity = this.decreaseSanity.bind(this);
        this.decreaseSanity = (amount) => {
            const oldLevel = this.sanityLevel;
            originalDecreaseSanity(amount);
            
            if (this.sanityLevel < oldLevel) {
                const sanityMeter = document.querySelector('.sanity-meter');
                if (sanityMeter && typeof createParticleEffect === 'function') {
                    const rect = sanityMeter.getBoundingClientRect();
                    createParticleEffect('horror', rect.right, rect.top, Math.min(amount * 2, 20));
                }
                
                /* @tweakable threshold for sanity distortion effect */
                const sanityDistortionThreshold = 15;
                
                if (amount >= sanityDistortionThreshold && typeof createAdvancedDistortion === 'function') {
                    createAdvancedDistortion(amount / 30);
                }
                
                /* @tweakable critical sanity threshold */
                const criticalSanityThreshold = 35;
                
                if (this.sanityLevel <= criticalSanityThreshold && oldLevel > criticalSanityThreshold && typeof createLayeredAmbientSound === 'function') {
                    createLayeredAmbientSound();
                }
            }
        };
        
        const originalIncreaseSanity = this.increaseSanity.bind(this);
        this.increaseSanity = (amount) => {
            const oldLevel = this.sanityLevel;
            originalIncreaseSanity(amount);
            
            if (this.sanityLevel > oldLevel) {
                const sanityMeter = document.querySelector('.sanity-meter');
                if (sanityMeter && typeof createParticleEffect === 'function') {
                    const rect = sanityMeter.getBoundingClientRect();
                    createParticleEffect('sanity', rect.right, rect.top, Math.min(amount, 12));
                }
            }
        };
    }
    
    setupPresenceFeedback() {
        // Enhanced visual feedback for multiplayer events
        if (this.room) {
            const originalOnMessage = this.room.onmessage;
            this.room.onmessage = (event) => {
                const data = event.data;
                
                // Enhanced connection feedback
                if (data.type === 'connected' && data.clientId !== this.room.clientId) {
                    this.createConnectionEffect(data.username, 'joined');
                } else if (data.type === 'disconnected') {
                    this.createConnectionEffect(data.username, 'left');
                }
                
                // Call original handler
                if (originalOnMessage) {
                    originalOnMessage(event);
                }
            };
        }
    }
    
    createConnectionEffect(username, type) {
        /* @tweakable number of particles for connection effects */
        const connectionParticleCount = 8;
        
        // Create effect at user list location
        const userList = document.querySelector('.user-list');
        if (userList && typeof createParticleEffect === 'function') {
            const rect = userList.getBoundingClientRect();
            const effectType = type === 'joined' ? 'sanity' : 'horror';
            createParticleEffect(effectType, rect.left + rect.width / 2, rect.top + rect.height / 2, connectionParticleCount);
        }
        
        // Subtle screen effect
        if (type === 'joined') {
            document.body.style.filter = 'brightness(1.1) contrast(1.05)';
        } else {
            document.body.style.filter = 'brightness(0.9) contrast(1.1) saturate(0.9)';
        }
        
        /* @tweakable duration of connection effect */
        const connectionEffectDuration = 1500;
        
        setTimeout(() => {
            document.body.style.filter = '';
        }, connectionEffectDuration);
    }
    
    // NEW: Enhanced atmospheric responsiveness system
    setupAtmosphericResponsiveness() {
        const atmosphericUpdateInterval = 2000;
        
        setInterval(() => {
            this.updateAtmosphericState();
            this.triggerContextualEffects();
        }, atmosphericUpdateInterval);
    }
    
    updateAtmosphericState() {
        // Enhanced environmental responsiveness
        const fearLevel = this.fearLevel;
        const sanityLevel = this.sanityLevel;
        
        const minimalEffectsThreshold = 20;
        const moderateEffectsThreshold = 45;
        const intenseEffectsThreshold = 70;
        const extremeEffectsThreshold = 90;
        
        // Trigger enhanced visual effects based on state
        if (fearLevel > extremeEffectsThreshold || sanityLevel < 20) {
            this.triggerExtremeAtmosphericState();
        } else if (fearLevel > intenseEffectsThreshold || sanityLevel < 40) {
            this.triggerIntenseAtmosphericState();
        } else if (fearLevel > moderateEffectsThreshold || sanityLevel < 60) {
            this.triggerModerateAtmosphericState();
        } else if (fearLevel > minimalEffectsThreshold || sanityLevel < 80) {
            this.triggerMinimalAtmosphericState();
        }
    }
    
    triggerExtremeAtmosphericState() {
        /* @tweakable probability of extreme atmospheric effects */
        const extremeEffectProbability = 0.7;
        
        if (Math.random() < extremeEffectProbability) {
            if (typeof triggerEnhancedGlitch === 'function') {
                triggerEnhancedGlitch();
            }
            
            /* @tweakable probability of story events during extreme states */
            const extremeStoryProbability = 0.5;
            
            if (Math.random() < extremeStoryProbability && typeof triggerEnvironmentalStory === 'function') {
                triggerEnvironmentalStory('fear_rising');
            }
        }
    }
    
    triggerIntenseAtmosphericState() {
        /* @tweakable probability of intense atmospheric effects */
        const intenseEffectProbability = 0.5;
        
        if (Math.random() < intenseEffectProbability) {
            if (typeof createAdvancedDistortion === 'function') {
                createAdvancedDistortion(2);
            }
            
            /* @tweakable probability of ambient effects during intense states */
            const intenseAmbientProbability = 0.4;
            
            if (Math.random() < intenseAmbientProbability && typeof createDynamicAmbientLayer === 'function') {
                createDynamicAmbientLayer();
            }
        }
    }
    
    triggerModerateAtmosphericState() {
        /* @tweakable probability of moderate atmospheric effects */
        const moderateEffectProbability = 0.33;
        
        if (Math.random() < moderateEffectProbability) {
            if (typeof triggerSubtleGlitch === 'function') {
                triggerSubtleGlitch();
            }
            
            /* @tweakable probability of story events during moderate states */
            const moderateStoryProbability = 0.3;
            
            if (Math.random() < moderateStoryProbability && typeof triggerEnvironmentalStory === 'function') {
                triggerEnvironmentalStory('random');
            }
        }
    }
    
    triggerMinimalAtmosphericState() {
        const minimalEffectProbability = 0.22;
        
        if (Math.random() < minimalEffectProbability) {
            this.triggerSubtleEffect();
        }
    }
    
    triggerContextualEffects() {
        // Enhanced contextual effects based on game state
        const playerCount = this.room ? Object.keys(this.room.peers).length : 1;
        
        /* @tweakable minimum players for multiplayer story triggers */
        const multiplayerStoryThreshold = 2;
        
        if (playerCount >= multiplayerStoryThreshold && Math.random() < 0.1) {
            if (typeof triggerEnvironmentalStory === 'function') {
                triggerEnvironmentalStory('multiplayer_tension');
            }
        }
        
        // Sanity-based contextual effects
        if (this.sanityLevel < 50 && Math.random() < 0.2) {
            if (typeof triggerEnvironmentalStory === 'function') {
                triggerEnvironmentalStory('sanity_declining');
            }
        }
    }
    
    // NEW: Enhanced UI polish systems
    setupUIPolishSystems() {
        this.enhanceMessageAnimations();
        this.setupAdvancedHoverEffects();
        this.initializeProgressFeedback();
    }
    
    enhanceMessageAnimations() {
        // Monitor for new messages and enhance them
        const messageList = document.querySelector('.message-list');
        if (!messageList) return;
        
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains('message')) {
                        if (typeof animateMessageEntrance === 'function') {
                            animateMessageEntrance(node);
                        }
                    }
                });
            });
        });
        
        observer.observe(messageList, { childList: true });
    }
    
    setupAdvancedHoverEffects() {
        /* @tweakable fear level threshold for hover effects */
        const hoverFearThreshold = 40;
        
        // Enhanced channel hover effects
        const channels = document.querySelectorAll('.channel');
        channels.forEach(channel => {
            channel.addEventListener('mouseenter', () => {
                if (this.fearLevel > hoverFearThreshold) {
                    /* @tweakable probability of glitch on hover */
                    const hoverGlitchProbability = 0.15;
                    
                    if (Math.random() < hoverGlitchProbability && typeof triggerSubtleGlitch === 'function') {
                        triggerSubtleGlitch();
                    }
                }
            });
        });
    }
    
    initializeProgressFeedback() {
        // Update progress indicators when fear/sanity changes
        const originalIncreaseFear = this.increaseFearLevel.bind(this);
        this.increaseFearLevel = (amount) => {
            originalIncreaseFear(amount);
            if (typeof updateProgressIndicators === 'function') {
                updateProgressIndicators();
            }
        };
        
        const originalDecreaseFear = this.decreaseFearLevel.bind(this);
        this.decreaseFearLevel = (amount) => {
            originalDecreaseFear(amount);
            if (typeof updateProgressIndicators === 'function') {
                updateProgressIndicators();
            }
        };
        
        const originalDecreaseSanity = this.decreaseSanity.bind(this);
        this.decreaseSanity = (amount) => {
            originalDecreaseSanity(amount);
            if (typeof updateProgressIndicators === 'function') {
                updateProgressIndicators();
            }
        };
        
        const originalIncreaseSanity = this.increaseSanity.bind(this);
        this.increaseSanity = (amount) => {
            originalIncreaseSanity(amount);
            if (typeof updateProgressIndicators === 'function') {
                updateProgressIndicators();
            }
        };
    }
    
    // NEW: Presence awareness system
    startPresenceAwareness() {
        setInterval(() => {
            if (this.room && this.room.peers) {
                this.updateCollectiveFear();
                this.updateEnvironmentalState();
                this.triggerPresenceBasedEffects();
            }
        }, this.presenceAwarenessInterval);
    }
    
    updateCollectiveFear() {
        if (!this.room || !this.room.presence) return;
        
        // Calculate collective fear from all players
        let totalFear = 0;
        let playerCount = 0;
        
        Object.values(this.room.presence).forEach(presence => {
            if (presence.fearLevel !== undefined) {
                totalFear += presence.fearLevel;
                playerCount++;
            }
        });
        
        this.collectiveFearLevel = playerCount > 0 ? totalFear / playerCount : 0;
        
        // Broadcast our current state
        this.room.updatePresence({
            fearLevel: this.fearLevel,
            sanityLevel: this.sanityLevel,
            environmentalState: this.environmentalState
        });
    }
    
    updateEnvironmentalState() {
        const oldState = this.environmentalState;
        
        const normalThreshold = 30;
        const tenseThreshold = 60;
        const terrifyingThreshold = 85;
        
        if (this.collectiveFearLevel >= terrifyingThreshold) {
            this.environmentalState = 'terrifying';
        } else if (this.collectiveFearLevel >= tenseThreshold) {
            this.environmentalState = 'tense';
        } else if (this.collectiveFearLevel >= normalThreshold) {
            this.environmentalState = 'unsettling';
        } else {
            this.environmentalState = 'normal';
        }
        
        // Trigger environmental changes if state changed
        if (oldState !== this.environmentalState) {
            this.applyEnvironmentalChanges();
        }
    }
    
    applyEnvironmentalChanges() {
        const body = document.body;
        
        const environmentalTransitionDuration = 3000;
        
        body.style.transition = `filter ${environmentalTransitionDuration}ms ease-in-out`;
        
        switch(this.environmentalState) {
            case 'normal':
                body.style.filter = '';
                break;
            case 'unsettling':
                body.style.filter = 'brightness(0.95) contrast(1.05) saturate(0.9)';
                break;
            case 'tense':
                body.style.filter = 'brightness(0.85) contrast(1.15) saturate(0.7) hue-rotate(5deg)';
                break;
            case 'terrifying':
                body.style.filter = 'brightness(0.7) contrast(1.3) saturate(0.5) hue-rotate(15deg)';
                break;
        }
        
        // Add atmospheric sound based on state
        if (this.environmentalState !== 'normal') {
            const environmentalSoundProbability = 0.4;
            
            if (Math.random() < environmentalSoundProbability) {
                createLayeredAmbientSound();
            }
        }
    }
    
    triggerPresenceBasedEffects() {
        if (!this.room || !this.room.peers) return;
        
        const playerCount = Object.keys(this.room.peers).length;
        
        // Effects based on player count and collective state
        const isolationThreshold = 1;
        
        if (playerCount <= isolationThreshold && this.fearLevel > 40) {
            const isolationEffectProbability = 0.5;
            
            if (Math.random() < isolationEffectProbability) {
                this.triggerIsolationEffect();
            }
        }
        
        const collectiveTerrorThreshold = 70;
        
        if (this.collectiveFearLevel > collectiveTerrorThreshold && playerCount > 1) {
            const collectiveTerrorProbability = 0.3;
            
            if (Math.random() < collectiveTerrorProbability) {
                this.triggerCollectiveTerrorEffect();
            }
        }
    }
    
    triggerIsolationEffect() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("The silence grows heavier... you feel utterly alone...");
        }
        
        createAdvancedDistortion(2);
        createLayeredAmbientSound();
        
        const isolationFearIncrease = 22;
        
        this.increaseFearLevel(isolationFearIncrease);
        
        const isolationSanityDecrease = 8;
        
        this.decreaseSanity(isolationSanityDecrease);
    }
    
    triggerCollectiveTerrorEffect() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("The collective terror is palpable... something feeds on your shared fear...");
        }
        
        // Trigger effects for everyone
        if (this.room) {
            this.room.send({
                type: "collective_terror",
                intensity: this.collectiveFearLevel / 100,
                clientId: this.room.clientId
            });
        }
        
        createAdvancedDistortion(3);
        triggerScreenShake();
        
        const collectiveFearIncrease = 20;
        
        this.increaseFearLevel(collectiveFearIncrease);
    }
    
    // NEW: Environmental reaction system
    initializeEnvironmentalReactions() {
        // React to message typing patterns
        this.setupTypingReactions();
        
        // React to user inactivity
        this.setupInactivityReactions();
        
        // React to UI interactions
        this.setupInteractionReactions();
    }
    
    setupTypingReactions() {
        let typingStartTime = null;
        let typingPattern = [];
        
        const typingAnalysisWindow = 30000;
        
        if (this.typingBox) {
            this.typingBox.addEventListener('input', () => {
                const now = Date.now();
                
                if (!typingStartTime) {
                    typingStartTime = now;
                }
                
                typingPattern.push(now);
                
                // Analyze typing patterns for signs of stress
                if (typingPattern.length > 10) {
                    const intervals = [];
                    for (let i = 1; i < typingPattern.length; i++) {
                        intervals.push(typingPattern[i] - typingPattern[i-1]);
                    }
                    
                    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
                    
                    const rapidTypingThreshold = 150;
                    const slowTypingThreshold = 2000;
                    
                    if (avgInterval < rapidTypingThreshold) {
                        // Rapid typing suggests panic
                        const rapidTypingFearIncrease = 3;
                        
                        this.increaseFearLevel(rapidTypingFearIncrease);
                        
                        if (Math.random() < 0.2) {
                            triggerSubtleGlitch();
                        }
                    } else if (avgInterval > slowTypingThreshold) {
                        // Slow typing suggests hesitation/fear
                        const slowTypingSanityDecrease = 2;
                        
                        this.decreaseSanity(slowTypingSanityDecrease);
                    }
                }
                
                // Clean old pattern data
                if (now - typingStartTime > typingAnalysisWindow) {
                    typingPattern = typingPattern.filter(time => now - time < typingAnalysisWindow);
                    typingStartTime = typingPattern.length > 0 ? typingPattern[0] : null;
                }
            });
        }
    }
    
    setupInactivityReactions() {
        let lastActivityTime = Date.now();
        let inactivityWarningShown = false;
        
        const updateActivity = () => {
            lastActivityTime = Date.now();
            inactivityWarningShown = false;
        };
        
        document.addEventListener('mousemove', updateActivity);
        document.addEventListener('keypress', updateActivity);
        document.addEventListener('click', updateActivity);
        
        setInterval(() => {
            const inactiveTime = Date.now() - lastActivityTime;
            
            const inactivityWarningTime = 60000; // 1 minute
            
            const inactivityTerrorTime = 180000; // 3 minutes
            
            if (inactiveTime > inactivityTerrorTime) {
                this.triggerInactivityTerror();
            } else if (inactiveTime > inactivityWarningTime && !inactivityWarningShown) {
                this.triggerInactivityWarning();
                inactivityWarningShown = true;
            }
        }, 15000);
    }
    
    triggerInactivityWarning() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("The shadows notice your stillness...");
        }
        
        triggerSubtleGlitch();
        
        const inactivityWarningSanityDecrease = 3;
        
        this.decreaseSanity(inactivityWarningSanityDecrease);
    }
    
    triggerInactivityTerror() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("Your inactivity draws unwanted attention...");
        }
        
        createAdvancedDistortion(2);
        
        const inactivityFearIncrease = 12;
        const inactivitySanityDecrease = 8;
        
        this.increaseFearLevel(inactivityFearIncrease);
        this.decreaseSanity(inactivitySanityDecrease);
        
        if (Math.random() < 0.4) {
            this.triggerJumpscareEvent();
        }
    }
    
    setupInteractionReactions() {
        // Monitor cursor position for edge-dwelling behavior
        let edgeTime = 0;
        let lastEdgeWarning = 0;
        
        const edgeMargin = 50;
        
        document.addEventListener('mousemove', (e) => {
            const isAtEdge = e.clientX <= edgeMargin || 
                           e.clientX >= window.innerWidth - edgeMargin ||
                           e.clientY <= edgeMargin || 
                           e.clientY >= window.innerHeight - edgeMargin;
            
            if (isAtEdge) {
                edgeTime += 100;
                
                const edgeDwellingThreshold = 3000;
                const edgeWarningCooldown = 30000;
                
                if (edgeTime > edgeDwellingThreshold && Date.now() - lastEdgeWarning > edgeWarningCooldown) {
                    this.triggerEdgeEffect();
                    lastEdgeWarning = Date.now();
                }
            } else {
                edgeTime = Math.max(0, edgeTime - 50);
            }
        });
    }
    
    triggerEdgeEffect() {
        if (this.chatHandler) {
            this.chatHandler.addSystemMessage("Stop trying to escape... there's nowhere to run...");
        }
        
        if (typeof triggerPeripheralMovement === 'function') {
            triggerPeripheralMovement();
        }
        
        /* @tweakable fear increase for edge dwelling behavior */
        const edgeFearIncrease = 8;
        
        this.increaseFearLevel(edgeFearIncrease);
    }
}

// Initialize the game manager
document.addEventListener('DOMContentLoaded', () => {
    window.gameManager = new GameManager();
});

export { GameManager };