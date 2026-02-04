// Interactive horror challenges for the Discord horror experience
import { createStaticSound, playStatic, triggerVisualGlitch, triggerJumpscare } from './effects.js';

class HorrorChallenges {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.room = null;
        this.challenges = [];
        this.activeChallenges = [];
        this.challengeInterval = null;
        this.lastChallengeTime = 0;
        
                this.challengeCooldown = 100000; // 100 seconds
        
                this.challengeSuccessRate = 0; // 0-100%
        
        this.initChallenges();
    }
    
    setRoom(room) {
        this.room = room;
    }
    
    initChallenges() {
        // Define available horror challenges
        this.challenges = [
            {
                id: 'static_whispers',
                name: 'Static Whispers',
                description: 'Listen carefully! Type what the voice says through the static.',
                /* difficulty level (1-5) */
                difficulty: 1,
                /* fear reduction on success */
                fearBonus: 10,
                /* time limit in milliseconds */
                timeLimit: 20000, // 20 seconds
                handler: this.createStaticWhispersChallenge.bind(this)
            },
            {
                id: 'phantom_click',
                name: 'Phantom Click',
                description: 'Click the phantom apparition before it disappears!',
                difficulty: 2,
                fearBonus: 15,
                timeLimit: 10000, // 10 seconds
                handler: this.createPhantomClickChallenge.bind(this)
            },
            {
                id: 'message_decryption',
                name: 'Corrupted Message',
                description: 'Decrypt the corrupted message in the chat!',
                difficulty: 2,
                fearBonus: 15,
                timeLimit: 25000, // 25 seconds
                handler: this.createMessageDecryptionChallenge.bind(this)
            },
            {
                id: 'rhythm_sequence',
                name: 'Haunted Rhythm',
                description: 'Repeat the haunted rhythm pattern to banish the ghost!',
                difficulty: 3,
                fearBonus: 20,
                timeLimit: 15000, // 15 seconds
                handler: this.createRhythmSequenceChallenge.bind(this)
            },
            {
                id: 'shadow_escape',
                name: 'Shadow Escape',
                description: 'The shadows are closing in! Navigate to the light!',
                difficulty: 3,
                fearBonus: 25,
                timeLimit: 12000, // 12 seconds
                handler: this.createShadowEscapeChallenge.bind(this)
            }
        ];
    }
    
    startRandomChallenges() {
        // Start periodic challenge system
        if (this.challengeInterval) {
            clearInterval(this.challengeInterval);
        }
        
        /* interval to check for triggering challenges (ms) */
        const checkInterval = 25000; // 25 seconds
        
        this.challengeInterval = setInterval(() => {
            // Only trigger challenges if enough time has passed
            const now = Date.now();
            if (now - this.lastChallengeTime >= this.challengeCooldown) {
                
                // Chance based on fear level - higher fear = higher chance
                /* base probability of challenge trigger */
                const baseProbability = 0.25;
                
                /* how much fear level impacts trigger probability */
                const fearMultiplier = 0.4;
                
                const fearLevel = this.gameManager ? this.gameManager.fearLevel || 0 : 0;
                const fearRatio = fearLevel / 100;
                const probability = baseProbability + (fearRatio * fearMultiplier);
                
                if (Math.random() < probability) {
                    this.triggerRandomChallenge();
                }
            }
        }, checkInterval);
    }
    
    triggerRandomChallenge() {
        // If already has active challenge, don't trigger new one
        if (this.activeChallenges.length > 0) return;
        
        // Select a challenge based on current fear level
        const fearLevel = this.gameManager ? this.gameManager.fearLevel || 0 : 0;
        const availableChallenges = this.challenges.filter(challenge => {
            // Only show challenges appropriate for current fear level
            /* minimum fear required per difficulty level */
            const minFearRequired = challenge.difficulty * 20;
            return fearLevel >= minFearRequired;
        });
        
        if (availableChallenges.length === 0) return;
        
        // Weight selection toward harder challenges as fear increases
        const fearRatio = fearLevel / 100;
        const challengeWeights = availableChallenges.map(challenge => {
            return challenge.difficulty * fearRatio;
        });
        
        const totalWeight = challengeWeights.reduce((sum, weight) => sum + weight, 0);
        let randomValue = Math.random() * totalWeight;
        
        let selectedIndex = 0;
        for (let i = 0; i < challengeWeights.length; i++) {
            randomValue -= challengeWeights[i];
            if (randomValue <= 0) {
                selectedIndex = i;
                break;
            }
        }
        
        const selectedChallenge = availableChallenges[selectedIndex];
        this.startChallenge(selectedChallenge);
        this.lastChallengeTime = Date.now();
    }
    
    startChallenge(challenge) {
        // Create instance of the challenge
        const challengeInstance = {
            ...challenge,
            startTime: Date.now(),
            completed: false,
            succeeded: false,
            elements: []
        };
        
        // Add to active challenges
        this.activeChallenges.push(challengeInstance);
        
        // Notify the game
        if (this.gameManager && this.gameManager.notifyHorrorChallenge) {
            this.gameManager.notifyHorrorChallenge(challengeInstance);
        }
        
        // Call the specific challenge handler
        challenge.handler(challengeInstance);
        
        // Set timeout for challenge completion
        challengeInstance.timer = setTimeout(() => {
            this.endChallenge(challengeInstance, false);
        }, challenge.timeLimit);
        
        // Broadcast challenge to other players if in multiplayer
        if (this.room) {
            this.room.send({
                type: "horror_challenge_started",
                challengeId: challenge.id,
                difficulty: challenge.difficulty,
                clientId: this.room.clientId,
                username: this.getUsername()
            });
        }
        
        return challengeInstance;
    }
    
    endChallenge(challenge, succeeded) {
        // Remove from active challenges
        const index = this.activeChallenges.findIndex(c => c.id === challenge.id);
        if (index !== -1) {
            this.activeChallenges.splice(index, 1);
        }
        
        // Clear any timers
        if (challenge.timer) {
            clearTimeout(challenge.timer);
        }
        
        // Remove challenge UI elements
        if (challenge.elements && challenge.elements.length > 0) {
            challenge.elements.forEach(element => {
                if (element && element.parentNode) {
                    element.parentNode.removeChild(element);
                }
            });
        }
        
        challenge.completed = true;
        challenge.succeeded = succeeded;
        
        // Handle success or failure
        if (succeeded) {
            // Reward the player
            if (this.gameManager && this.gameManager.decreaseFearLevel) {
                this.gameManager.decreaseFearLevel(challenge.fearBonus);
            }
            
            /* success rate increase on completion */
            const successRateIncrease = 5;
            this.challengeSuccessRate = Math.min(100, this.challengeSuccessRate + successRateIncrease);
            
            // Display success message
            if (window.chatHandler) {
                window.chatHandler.addSystemMessage(`You completed the "${challenge.name}" challenge! Fear decreased.`);
            }
            
            // Play success sound
            this.playHaunterSound(0.1);
            
            // Enhanced success feedback
            const challengeElements = document.querySelectorAll('.horror-challenge');
            if (challengeElements.length > 0) {
                const rect = challengeElements[0].getBoundingClientRect();
                createParticleEffect('sanity', rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
            }
            
            // Positive environmental effect
            document.body.style.filter = 'brightness(1.2) contrast(0.9) saturate(1.1)';
            setTimeout(() => {
                document.body.style.filter = '';
            }, 2000);
        } else {
            // Penalty for failure
            /* fear increase multiplier on failure */
            const fearPenaltyMultiplier = 5;
            
            if (this.gameManager && this.gameManager.increaseFearLevel) {
                this.gameManager.increaseFearLevel(challenge.difficulty * fearPenaltyMultiplier);
            }
            
            /* success rate decrease on failure */
            const successRateDecrease = 10;
            this.challengeSuccessRate = Math.max(0, this.challengeSuccessRate - successRateDecrease);
            
            // Display failure message
            if (window.chatHandler) {
                window.chatHandler.addSystemMessage(`You failed the "${challenge.name}" challenge! Fear increased.`);
            }
            
            // Play failure effect
            triggerVisualGlitch();
            
            // Enhanced failure feedback
            const challengeElements = document.querySelectorAll('.horror-challenge');
            if (challengeElements.length > 0) {
                const rect = challengeElements[0].getBoundingClientRect();
                createParticleEffect('horror', rect.left + rect.width / 2, rect.top + rect.height / 2, 25);
            }
            
            createAdvancedDistortion(2);
            
                        const failureShakeIntensity = 1.5;
            
            setTimeout(() => {
                triggerScreenShake();
            }, 300);
        }
        
        // Broadcast challenge result to other players if in multiplayer
        if (this.room) {
            this.room.send({
                type: "horror_challenge_completed",
                challengeId: challenge.id,
                succeeded: succeeded,
                clientId: this.room.clientId,
                username: this.getUsername()
            });
        }
        
        // Adjust future challenge difficulty based on performance
        this.updateChallengeDifficulty();
    }
    
    updateChallengeDifficulty() {
        /* high success threshold percentage */
        const highSuccessThreshold = 70;
        
        /* low success threshold percentage */
        const lowSuccessThreshold = 30;
        
        // Adjust challenge cooldown based on success rate
        if (this.challengeSuccessRate > highSuccessThreshold) {
            // Player is doing well, reduce cooldown to increase frequency
            /* cooldown reduction for skilled players (ms) */
            const cooldownReduction = 10000;
            
            /* minimum challenge cooldown (ms) */
            const minCooldown = 60000;
            
            this.challengeCooldown = Math.max(minCooldown, this.challengeCooldown - cooldownReduction);
        } else if (this.challengeSuccessRate < lowSuccessThreshold) {
            // Player is struggling, increase cooldown
            /* cooldown increase for struggling players (ms) */
            const cooldownIncrease = 20000;
            
            /* maximum challenge cooldown (ms) */
            const maxCooldown = 240000;
            
            this.challengeCooldown = Math.min(maxCooldown, this.challengeCooldown + cooldownIncrease);
        }
    }
    
    createStaticWhispersChallenge(challenge) {
        // Generate a random phrase to whisper
        const whisperPhrases = [
            "behind you",
            "never alone",
            "always watching",
            "hear me",
            "remember me",
            "find me",
            "help us",
            "stay quiet",
            "darkness comes",
            "they are here",
            "don't turn around",
            "can't escape",
            "nowhere to hide"
        ];
        
        /* phrase selection method (0=random, 1=fear-based) */
        const phraseSelectionMethod = 1;
        
        let phrase;
        if (phraseSelectionMethod === 0 || !this.gameManager) {
            // Random selection
            phrase = whisperPhrases[Math.floor(Math.random() * whisperPhrases.length)];
        } else {
            // Fear-based selection - scarier phrases at higher fear levels
            const fearRatio = this.gameManager.fearLevel / 100;
            const fearBasedIndex = Math.min(
                whisperPhrases.length - 1, 
                Math.floor(fearRatio * whisperPhrases.length)
            );
            phrase = whisperPhrases[fearBasedIndex];
        }
        
        challenge.answer = phrase;
        
        // Create challenge UI
        const challengeContainer = document.createElement('div');
        challengeContainer.className = 'horror-challenge static-whispers';
        challengeContainer.innerHTML = `
            <div class="challenge-header">
                <h3>${challenge.name}</h3>
                <div class="challenge-timer"></div>
            </div>
            <div class="challenge-description">${challenge.description}</div>
            <div class="challenge-content">
                <input type="text" class="challenge-input" placeholder="Type what you hear...">
                <button class="challenge-submit">Submit</button>
            </div>
        `;
        
        document.body.appendChild(challengeContainer);
        challenge.elements.push(challengeContainer);
        
        // Add timer visualization
        const timerEl = challengeContainer.querySelector('.challenge-timer');
        const totalTime = challenge.timeLimit;
        const startTime = Date.now();
        
        const timerInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = totalTime - elapsed;
            
            if (remaining <= 0) {
                clearInterval(timerInterval);
                return;
            }
            
            const percent = (remaining / totalTime) * 100;
            timerEl.style.width = `${percent}%`;
            
            // Change color as time decreases
            if (percent < 30) {
                timerEl.style.backgroundColor = '#f04747';
            } else if (percent < 60) {
                timerEl.style.backgroundColor = '#faa61a';
            }
        }, 50);
        
        // Play whispered phrase
        setTimeout(() => {
            // First play static sound
            this.playStaticSound(0.2, 2000);
            
            // Speech synthesis for whisper
            const speechUtterance = new SpeechSynthesisUtterance(phrase);
            speechUtterance.volume = 0.5;
            speechUtterance.rate = 0.8;
            speechUtterance.pitch = 0.3;
            
            window.speechSynthesis.speak(speechUtterance);
        }, 1000);
        
        // Handle submission
        const inputEl = challengeContainer.querySelector('.challenge-input');
        const submitBtn = challengeContainer.querySelector('.challenge-submit');
        
        const checkAnswer = () => {
            const userAnswer = inputEl.value.toLowerCase().trim();
            const success = userAnswer === challenge.answer;
            this.endChallenge(challenge, success);
            clearInterval(timerInterval);
        };
        
        submitBtn.addEventListener('click', checkAnswer);
        inputEl.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                checkAnswer();
            }
        });
        
        // Focus input for immediate typing
        setTimeout(() => {
            inputEl.focus();
        }, 500);
    }
    
    createPhantomClickChallenge(challenge) {
        // Create phantom element that moves around
        const phantom = document.createElement('div');
        phantom.className = 'horror-phantom';
        phantom.style.cssText = `
            position: fixed;
            width: 50px;
            height: 50px;
            background-color: rgba(255,255,255,0.2);
            border-radius: 50%;
            box-shadow: 0 0 15px 5px rgba(255,255,255,0.2);
            pointer-events: all;
            cursor: pointer;
            z-index: 9999;
        `;
        
        document.body.appendChild(phantom);
        challenge.elements.push(phantom);
        
        // Create instructions
        const instructions = document.createElement('div');
        instructions.className = 'challenge-instructions';
        instructions.innerHTML = `
            <div class="challenge-header">
                <h3>${challenge.name}</h3>
                <div class="challenge-timer"></div>
            </div>
            <div class="challenge-description">${challenge.description}</div>
        `;
        
        document.body.appendChild(instructions);
        challenge.elements.push(instructions);
        
        // Add timer visualization
        const timerEl = instructions.querySelector('.challenge-timer');
        const totalTime = challenge.timeLimit;
        const startTime = Date.now();
        
        const timerInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = totalTime - elapsed;
            
            if (remaining <= 0) {
                clearInterval(timerInterval);
                return;
            }
            
            const percent = (remaining / totalTime) * 100;
            timerEl.style.width = `${percent}%`;
            
            // Change color as time decreases
            if (percent < 30) {
                timerEl.style.backgroundColor = '#f04747';
            } else if (percent < 60) {
                timerEl.style.backgroundColor = '#faa61a';
            }
        }, 50);
        
        // Move phantom around randomly
        const movePhantom = () => {
            const x = Math.random() * (window.innerWidth - 100) + 50;
            const y = Math.random() * (window.innerHeight - 100) + 50;
            
            // Make sure it doesn't overlap with instructions
            const instructionsRect = instructions.getBoundingClientRect();
            if (x > instructionsRect.left - 50 && x < instructionsRect.right + 50 &&
                y > instructionsRect.top - 50 && y < instructionsRect.bottom + 50) {
                movePhantom(); // Try again
                return;
            }
            
            phantom.style.left = `${x}px`;
            phantom.style.top = `${y}px`;
            
            // Random opacity flicker
            /* phantom minimum opacity */
            const minOpacity = 0.1;
            
            /* phantom maximum opacity */
            const maxOpacity = 0.8;
            
            phantom.style.opacity = minOpacity + Math.random() * (maxOpacity - minOpacity);
        };
        
        // Initial position
        movePhantom();
        
        // Move every 1-2 seconds
        /* phantom movement interval range (ms) */
        const movementIntervalMin = 1000;
        const movementIntervalMax = 2000;
        
        const movementInterval = setInterval(movePhantom, 
            movementIntervalMin + Math.random() * (movementIntervalMax - movementIntervalMin));
        
        // Play eerie sound
        this.playHaunterSound(0.2);
        
        // Handle click on phantom
        phantom.addEventListener('click', () => {
            clearInterval(movementInterval);
            clearInterval(timerInterval);
            this.endChallenge(challenge, true);
        });
        
        // Cleanup if challenge expires
        challenge.timer = setTimeout(() => {
            clearInterval(movementInterval);
            clearInterval(timerInterval);
            this.endChallenge(challenge, false);
        }, challenge.timeLimit);
    }
    
    createMessageDecryptionChallenge(challenge) {
        // Generate a corrupted message to decrypt
        const messages = [
            "the ghost is watching",
            "help me escape this place",
            "they are trapped in the static",
            "do not trust the shadows",
            "listen to the whispers",
            "find the hidden message",
            "the ghost is watching",
            "help me escape this place",
            "they are trapped in the static",
            "do not trust the shadows",
            "listen to the whispers",
            "find the hidden message",
            "I can feel eyes on me.",
            "There is no way out.",
            "It wears their face.",
            "The static speaks to me.",
            "It smells of decay.",
            "Am I real?",
            "It's inside me.",
            "It's coming for you.",
            "I remember screaming.",
            "Everything disappears.",
            "Don't look behind you.",
            "The silence is deafening.",
            "Just let go.",
            "They never left.",
            "The floor is soft.",
            "The air is thick here.",
            "Don't make a sound.",
            "The numbers are wrong.",
            "This isn't our world.",
            "Forget your name."
        ];
        
        const originalMessage = messages[Math.floor(Math.random() * messages.length)];
        challenge.answer = originalMessage;
        
        // Corrupt the message
        const corruptMessage = this.corruptText(originalMessage);
        
        // Create the challenge UI
        const challengeContainer = document.createElement('div');
        challengeContainer.className = 'horror-challenge message-decryption';
        challengeContainer.innerHTML = `
            <div class="challenge-header">
                <h3>${challenge.name}</h3>
                <div class="challenge-timer"></div>
            </div>
            <div class="challenge-description">${challenge.description}</div>
            <div class="challenge-content">
                <div class="corrupted-message">${corruptMessage}</div>
                <input type="text" class="challenge-input" placeholder="Type the decrypted message...">
                <button class="challenge-submit">Submit</button>
            </div>
        `;
        
        document.body.appendChild(challengeContainer);
        challenge.elements.push(challengeContainer);
        
        // Add timer visualization
        const timerEl = challengeContainer.querySelector('.challenge-timer');
        const totalTime = challenge.timeLimit;
        const startTime = Date.now();
        
        const timerInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = totalTime - elapsed;
            
            if (remaining <= 0) {
                clearInterval(timerInterval);
                return;
            }
            
            const percent = (remaining / totalTime) * 100;
            timerEl.style.width = `${percent}%`;
            
            // Change color as time decreases
            if (percent < 30) {
                timerEl.style.backgroundColor = '#f04747';
            } else if (percent < 60) {
                timerEl.style.backgroundColor = '#faa61a';
            }
        }, 50);
        
        // Get hint after a delay
        setTimeout(() => {
            // Add a slightly less corrupted version
            const corruptedMessageEl = challengeContainer.querySelector('.corrupted-message');
            
            /* probability of showing correct character in hint */
            const hintRevealProbability = 0.7;
            
            const lesserCorruptMessage = originalMessage.split('').map((char, i) => {
                return Math.random() < hintRevealProbability ? char : corruptMessage[i];
            }).join('');
            
            corruptedMessageEl.innerHTML = lesserCorruptMessage;
            
            // Play glitch effect
            this.triggerVisualGlitchSmall();
        }, challenge.timeLimit * 0.6);
        
        // Handle submission
        const inputEl = challengeContainer.querySelector('.challenge-input');
        const submitBtn = challengeContainer.querySelector('.challenge-submit');
        
        const checkAnswer = () => {
            const userAnswer = inputEl.value.toLowerCase().trim();
            
            /* minimum string similarity threshold for success */
            const similarityThreshold = 0.8; // 80% similarity is good enough
            
            // Allow for slight differences in answers
            const similarity = this.calculateStringSimilarity(userAnswer, challenge.answer);
            const success = similarity >= similarityThreshold;
            
            this.endChallenge(challenge, success);
            clearInterval(timerInterval);
        };
        
        submitBtn.addEventListener('click', checkAnswer);
        inputEl.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                checkAnswer();
            }
        });
        
        // Focus input
        setTimeout(() => {
            inputEl.focus();
        }, 500);
    }
    
    createRhythmSequenceChallenge(challenge) {
        /* minimum sequence length */
        const minSequenceLength = 4;
        
        /* additional random sequence length */
        const additionalRandomLength = 3;
        
        // Create a rhythm sequence to repeat
        const sequenceLength = minSequenceLength + Math.floor(Math.random() * additionalRandomLength);
        const sequence = [];
        
        for (let i = 0; i < sequenceLength; i++) {
            sequence.push(Math.floor(Math.random() * 4)); // 0-3 representing different buttons
        }
        
        challenge.sequence = sequence;
        challenge.playerSequence = [];
        
        // Create the challenge UI
        const challengeContainer = document.createElement('div');
        challengeContainer.className = 'horror-challenge rhythm-sequence';
        challengeContainer.innerHTML = `
            <div class="challenge-header">
                <h3>${challenge.name}</h3>
                <div class="challenge-timer"></div>
            </div>
            <div class="challenge-description">${challenge.description}</div>
            <div class="challenge-content">
                <div class="sequence-display">Watch the pattern...</div>
                <div class="rhythm-buttons">
                    <button class="rhythm-btn" data-index="0"></button>
                    <button class="rhythm-btn" data-index="1"></button>
                    <button class="rhythm-btn" data-index="2"></button>
                    <button class="rhythm-btn" data-index="3"></button>
                </div>
            </div>
        `;
        
        document.body.appendChild(challengeContainer);
        challenge.elements.push(challengeContainer);
        
        // Add timer visualization
        const timerEl = challengeContainer.querySelector('.challenge-timer');
        const totalTime = challenge.timeLimit;
        const startTime = Date.now();
        
        const timerInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = totalTime - elapsed;
            
            if (remaining <= 0) {
                clearInterval(timerInterval);
                return;
            }
            
            const percent = (remaining / totalTime) * 100;
            timerEl.style.width = `${percent}%`;
            
            // Change color as time decreases
            if (percent < 30) {
                timerEl.style.backgroundColor = '#f04747';
            } else if (percent < 60) {
                timerEl.style.backgroundColor = '#faa61a';
            }
        }, 50);
        
        // Play the sequence first
        const buttons = challengeContainer.querySelectorAll('.rhythm-btn');
        const display = challengeContainer.querySelector('.sequence-display');
        
        const playSequence = () => {
            display.textContent = "Watch carefully...";
            
            let i = 0;
            
            /* interval between pattern elements (ms) */
            const patternInterval = 600;
            
            /* button highlight duration (ms) */
            const buttonHighlightDuration = 300;
            
            const intervalId = setInterval(() => {
                if (i >= sequence.length) {
                    clearInterval(intervalId);
                    display.textContent = "Now repeat the pattern!";
                    enableButtons();
                    return;
                }
                
                const btnIndex = sequence[i];
                const btn = buttons[btnIndex];
                
                // Highlight button
                btn.classList.add('active');
                
                // Play sound based on button index
                this.playRhythmSound(btnIndex);
                
                // Remove highlight after a short time
                setTimeout(() => {
                    btn.classList.remove('active');
                }, buttonHighlightDuration);
                
                i++;
            }, patternInterval);
        };
        
        // Enable buttons for player input
        const enableButtons = () => {
            buttons.forEach(btn => {
                btn.addEventListener('click', handleButtonClick);
                btn.classList.add('enabled');
            });
        };
        
        // Handle button clicks
        const handleButtonClick = (e) => {
            const btnIndex = parseInt(e.target.dataset.index);
            challenge.playerSequence.push(btnIndex);
            
            // Highlight button
            e.target.classList.add('active');
            setTimeout(() => {
                e.target.classList.remove('active');
            }, 300);
            
            // Play sound based on button index
            this.playRhythmSound(btnIndex);
            
            // Check if sequence is complete
            if (challenge.playerSequence.length === challenge.sequence.length) {
                // Compare sequences
                const correct = challenge.playerSequence.every((val, index) => val === challenge.sequence[index]);
                
                // Disable buttons
                buttons.forEach(btn => {
                    btn.removeEventListener('click', handleButtonClick);
                    btn.classList.remove('enabled');
                });
                
                clearInterval(timerInterval);
                this.endChallenge(challenge, correct);
            }
        };
        
        // Start showing sequence after a short delay
        setTimeout(playSequence, 1000);
    }
    
    createShadowEscapeChallenge(challenge) {
        // Create a shadow escape mini-game
        const gameContainer = document.createElement('div');
        gameContainer.className = 'horror-challenge shadow-escape';
        gameContainer.innerHTML = `
            <div class="challenge-header">
                <h3>${challenge.name}</h3>
                <div class="challenge-timer"></div>
            </div>
            <div class="challenge-description">${challenge.description}</div>
            <div class="challenge-content">
                <div class="shadow-game">
                    <div class="player-avatar"></div>
                    <div class="exit-light"></div>
                    <div class="shadow-overlay"></div>
                </div>
            </div>
        `;
        
        document.body.appendChild(gameContainer);
        challenge.elements.push(gameContainer);
        
        // Add timer visualization
        const timerEl = gameContainer.querySelector('.challenge-timer');
        const totalTime = challenge.timeLimit;
        const startTime = Date.now();
        
        const timerInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = totalTime - elapsed;
            
            if (remaining <= 0) {
                clearInterval(timerInterval);
                return;
            }
            
            const percent = (remaining / totalTime) * 100;
            timerEl.style.width = `${percent}%`;
            
            // Change color as time decreases
            if (percent < 30) {
                timerEl.style.backgroundColor = '#f04747';
            } else if (percent < 60) {
                timerEl.style.backgroundColor = '#faa61a';
            }
        }, 50);
        
        // Set up the game elements
        const gameArea = gameContainer.querySelector('.shadow-game');
        const player = gameContainer.querySelector('.player-avatar');
        const exitLight = gameContainer.querySelector('.exit-light');
        const shadowOverlay = gameContainer.querySelector('.shadow-overlay');
        
        // Position elements
        gameArea.style.cssText = `
            position: relative;
            width: 300px;
            height: 200px;
            background-color: #121212;
            margin: 0 auto;
            overflow: hidden;
            border: 2px solid #333;
        `;
        
        player.style.cssText = `
            position: absolute;
            width: 20px;
            height: 20px;
            background-color: #f1f1f1;
            border-radius: 50%;
            left: 20px;
            top: 100px;
            z-index: 2;
        `;
        
        exitLight.style.cssText = `
            position: absolute;
            width: 30px;
            height: 30px;
            background: radial-gradient(#ffffff, transparent 70%);
            right: 20px;
            top: 100px;
            border-radius: 50%;
            z-index: 1;
        `;
        
        shadowOverlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at 30px 100px, transparent 20px, rgba(0,0,0,0.85) 40px);
            z-index: 3;
            pointer-events: none;
        `;
        
        // Game state
        let playerX = 20;
        let playerY = 100;
        
        /* player movement speed (pixels per frame) */
        const playerSpeed = 4;
        
        const exitX = 280;
        const exitY = 100;
        let obstacles = [];
        
        // Create obstacles
        /* number of shadow obstacles */
        const obstacleCount = 5;
        
        for (let i = 0; i < obstacleCount; i++) {
            const obstacle = document.createElement('div');
            obstacle.className = 'shadow-obstacle';
            
            /* min obstacle size (pixels) */
            const minObstacleSize = 20;
            
            /* additional random obstacle size (pixels) */
            const additionalRandomSize = 30;
            
            const obstacleWidth = minObstacleSize + Math.random() * additionalRandomSize;
            const obstacleHeight = minObstacleSize + Math.random() * additionalRandomSize;
            
            obstacle.style.cssText = `
                position: absolute;
                width: ${obstacleWidth}px;
                height: ${obstacleHeight}px;
                background-color: #333;
                left: ${80 + (i * 40)}px;
                top: ${40 + Math.random() * 120}px;
                z-index: 1;
            `;
            
            gameArea.appendChild(obstacle);
            obstacles.push({
                element: obstacle,
                x: parseFloat(obstacle.style.left),
                y: parseFloat(obstacle.style.top),
                width: parseFloat(obstacle.style.width),
                height: parseFloat(obstacle.style.height)
            });
            
            challenge.elements.push(obstacle);
        }
        
        // Movement handlers
        let keys = { up: false, down: false, left: false, right: false };
        
        const keyDownHandler = (e) => {
            if (e.key === 'ArrowUp' || e.key === 'w') keys.up = true;
            if (e.key === 'ArrowDown' || e.key === 's') keys.down = true;
            if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
            if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
        };
        
        const keyUpHandler = (e) => {
            if (e.key === 'ArrowUp' || e.key === 'w') keys.up = false;
            if (e.key === 'ArrowDown' || e.key === 's') keys.down = false;
            if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
            if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
        };
        
        document.addEventListener('keydown', keyDownHandler);
        document.addEventListener('keyup', keyUpHandler);
        
        // Game loop
        const gameLoop = () => {
            // Move player
            if (keys.up) playerY = Math.max(10, playerY - playerSpeed);
            if (keys.down) playerY = Math.min(180, playerY + playerSpeed);
            if (keys.left) playerX = Math.max(10, playerX - playerSpeed);
            if (keys.right) playerX = Math.min(280, playerX + playerSpeed);
            
            // Update player position
            player.style.left = `${playerX}px`;
            player.style.top = `${playerY}px`;
            
            // Update shadow overlay to follow player
            shadowOverlay.style.background = `radial-gradient(circle at ${playerX + 10}px ${playerY + 10}px, transparent 20px, rgba(0,0,0,0.85) 40px)`;
            
            // Check collisions with obstacles
            for (const obstacle of obstacles) {
                if (playerX + 20 > obstacle.x && playerX < obstacle.x + obstacle.width &&
                    playerY + 20 > obstacle.y && playerY < obstacle.y + obstacle.height) {
                    // Collision - push player back
                    /* collision pushback multiplier */
                    const pushbackMultiplier = 2;
                    
                    if (keys.right) playerX -= playerSpeed * pushbackMultiplier;
                    if (keys.left) playerX += playerSpeed * pushbackMultiplier;
                    if (keys.down) playerY -= playerSpeed * pushbackMultiplier;
                    if (keys.up) playerY += playerSpeed * pushbackMultiplier;
                    
                    player.style.left = `${playerX}px`;
                    player.style.top = `${playerY}px`;
                    
                    // Play effect
                    this.playCollisionSound();
                    break;
                }
            }
            
            // Check if player reached exit
            const distance = Math.sqrt(Math.pow(exitX - playerX, 2) + Math.pow(exitY - playerY, 2));
            
            /* success distance threshold (pixels) */
            const exitReachThreshold = 30;
            
            if (distance < exitReachThreshold) {
                // Success!
                clearInterval(timerInterval);
                document.removeEventListener('keydown', keyDownHandler);
                document.removeEventListener('keyup', keyUpHandler);
                this.endChallenge(challenge, true);
                return;
            }
            
            // Move shadow creatures (additional difficulty)
            /* shadow creature spawn probability per frame */
            const creatureSpawnProbability = 0.05;
            
            if (Math.random() < creatureSpawnProbability) {
                const shadowCreature = document.createElement('div');
                shadowCreature.className = 'shadow-creature';
                shadowCreature.style.cssText = `
                    position: absolute;
                    width: 15px;
                    height: 15px;
                    background-color: #000;
                    border-radius: 50%;
                    opacity: 0.7;
                    left: ${Math.random() * 280}px;
                    top: ${Math.random() * 180}px;
                    z-index: 2;
                `;
                
                gameArea.appendChild(shadowCreature);
                challenge.elements.push(shadowCreature);
                
                // Move towards player
                const creatureInterval = setInterval(() => {
                    const creatureX = parseFloat(shadowCreature.style.left);
                    const creatureY = parseFloat(shadowCreature.style.top);
                    
                    // Calculate direction to player
                    const dx = playerX - creatureX;
                    const dy = playerY - creatureY;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    /* creature catch distance (pixels) */
                    const creatureCatchDistance = 15;
                    
                    if (distance < creatureCatchDistance) {
                        // Caught by shadow creature!
                        clearInterval(creatureInterval);
                        clearInterval(timerInterval);
                        document.removeEventListener('keydown', keyDownHandler);
                        document.removeEventListener('keyup', keyUpHandler);
                        this.endChallenge(challenge, false);
                        return;
                    }
                    
                    // Move towards player
                    /* shadow creature movement speed */
                    const creatureSpeed = 1.5;
                    
                    const newX = creatureX + (dx / distance) * creatureSpeed;
                    const newY = creatureY + (dy / distance) * creatureSpeed;
                    
                    shadowCreature.style.left = `${newX}px`;
                    shadowCreature.style.top = `${newY}px`;
                }, 50);
                
                // Clean up interval if challenge ends
                challenge.creatureIntervals = challenge.creatureIntervals || [];
                challenge.creatureIntervals.push(creatureInterval);
            }
        };
        
        /* game update interval (ms) */
        const gameUpdateInterval = 30;
        
        const gameInterval = setInterval(gameLoop, gameUpdateInterval);
        
        // Clean up when challenge ends
        const originalEndChallenge = challenge.endChallenge;
        challenge.endChallenge = (succeeded) => {
            clearInterval(gameInterval);
            if (challenge.creatureIntervals) {
                challenge.creatureIntervals.forEach(interval => clearInterval(interval));
            }
            document.removeEventListener('keydown', keyDownHandler);
            document.removeEventListener('keyup', keyUpHandler);
            originalEndChallenge(succeeded);
        };
    }
    
    calculateStringSimilarity(str1, str2) {
        if (str1.length === 0) return str2.length === 0 ? 1 : 0;
        if (str2.length === 0) return 0;
        
        // Calculate Levenshtein distance
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                const cost = str2[i - 1] === str1[j - 1] ? 0 : 1;
                matrix[i][j] = Math.min(
                    matrix[i - 1][j] + 1,      // deletion
                    matrix[i][j - 1] + 1,      // insertion
                    matrix[i - 1][j - 1] + cost // substitution
                );
            }
        }
        
        // Convert distance to similarity score (0-1)
        /* similarity normalization factor */
        const normalizationFactor = 1.2;
        
        const maxLength = Math.max(str1.length, str2.length);
        const distance = matrix[str2.length][str1.length];
        return Math.max(0, Math.min(1, 1 - (distance / (maxLength * normalizationFactor))));
    }
    
    // Helper methods for challenge effects
    
    playStaticSound(volume = 0.3, duration = 1000) {
        if (typeof playStatic === 'function') {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const staticSound = createStaticSound(audioContext);
            playStatic(audioContext, staticSound, volume, duration);
        }
    }
    
    playHaunterSound(volume = 0.2) {
        this.playStaticSound(volume);
        setTimeout(() => {
            this.triggerVisualGlitchSmall();
        }, 300);
    }
    
    playRhythmSound(buttonIndex) {
        // Different sound for each button
        switch(buttonIndex) {
            case 0:
                this.playTone(200, 0.3);
                break;
            case 1:
                this.playTone(300, 0.3);
                break;
            case 2:
                this.playTone(400, 0.3);
                break;
            case 3:
                this.playTone(500, 0.3);
                break;
        }
    }
    
    playCollisionSound() {
        this.playTone(150, 0.1);
    }
    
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
    
    triggerVisualGlitchSmall() {
        /* small glitch duration (ms) */
        const glitchDuration = 200;
        
        /* small glitch intensity (pixels) */
        const glitchIntensity = '2px';
        
        if (typeof triggerVisualGlitch === 'function') {
            const overlay = document.getElementById('glitch-overlay');
            if (overlay) overlay.style.opacity = '0.2';
            
            document.body.style.filter = `saturate(1.5) hue-rotate(${Math.random() * 10 - 5}deg) blur(${Math.random() * parseFloat(glitchIntensity)}px)`;
            
            setTimeout(() => {
                if (overlay) overlay.style.opacity = '0';
                document.body.style.filter = '';
            }, glitchDuration);
        }
    }
    
    corruptText(text) {
        /* corruption character set */
        const corruptChars = '!@#$%^&*()_+-=[]{}|;:,./<>?`~АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя';
        
        /* corruption probability per character */
        const corruptionProbability = 0.6;
        
        return text.split('').map(char => {
            if (Math.random() < corruptionProbability) {
                return corruptChars[Math.floor(Math.random() * corruptChars.length)];
            }
            return char;
        }).join('');
    }
    
    getUsername() {
        return this.room ? 
            this.room.peers[this.room.clientId]?.username || 'You' : 
            'You';
    }
}

export default HorrorChallenges;