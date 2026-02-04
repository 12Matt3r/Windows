/**
 * Retro Snake Game - Main Process
 * Classic Snake game with enhanced features and multiple difficulty levels
 */

const { PluginAPI } = require('../../../src/types/plugin');

class SnakeGamePlugin {
    constructor() {
        this.api = null;
        this.gameState = new GameState();
        this.highScores = [];
        this.settings = {
            difficulty: 'medium',
            speed: 150,
            soundEnabled: true,
            showGrid: false,
            theme: 'classic'
        };
        this.gameLoop = null;
    }

    async onLoad(api) {
        this.api = api;
        
        // Request necessary permissions
        await api.permissions.request(['storage', 'animation', 'audio', 'user-input']);
        
        // Initialize game state
        await this.initializeGame();
        
        // Set up event listeners
        api.events.on('snake-start', this.handleGameStart.bind(this));
        api.events.on('snake-pause', this.handleGamePause.bind(this));
        api.events.on('snake-restart', this.handleGameRestart.bind(this));
        api.events.on('snake-difficulty-change', this.handleDifficultyChange.bind(this));
        
        return true;
    }

    async onEnable() {
        // Register game service
        this.api.services.register('snake-game', {
            getState: () => this.gameState.getState(),
            getHighScores: () => this.highScores.slice(0, 10),
            saveScore: (score, difficulty) => this.saveHighScore(score, difficulty),
            getSettings: () => this.settings,
            updateSettings: (settings) => this.updateSettings(settings),
            pause: () => this.pauseGame(),
            resume: () => this.resumeGame(),
            restart: () => this.restartGame()
        });
        
        // Register configuration
        this.api.config.register('snake-game', this.settings);
        
        // Load saved data
        await this.loadHighScores();
        await this.loadSettings();
        
        return true;
    }

    async onDisable() {
        // Save game state before disable
        if (this.gameState.isRunning) {
            await this.pauseGame();
        }
        
        await this.saveHighScores();
        await this.saveSettings();
        
        // Unregister services
        this.api.services.unregister('snake-game');
        
        return true;
    }

    async initializeGame() {
        this.gameState = new GameState();
        this.gameState.initialize(20, 20); // 20x20 grid
        
        // Load saved data
        await this.loadHighScores();
        await this.loadSettings();
    }

    handleGameStart(event) {
        this.startGame();
    }

    handleGamePause(event) {
        if (this.gameState.isRunning) {
            this.pauseGame();
        } else {
            this.resumeGame();
        }
    }

    handleGameRestart(event) {
        this.restartGame();
    }

    handleDifficultyChange(event) {
        const { difficulty } = event.data;
        this.updateSettings({ difficulty });
        this.restartGame();
    }

    startGame() {
        this.gameState.reset();
        this.gameState.isRunning = true;
        
        // Start game loop
        this.startGameLoop();
        
        // Emit game started event
        this.api.events.emit('snake-game-started', { 
            state: this.gameState.getState(),
            settings: this.settings 
        });
    }

    pauseGame() {
        this.gameState.isRunning = false;
        if (this.gameLoop) {
            clearTimeout(this.gameLoop);
            this.gameLoop = null;
        }
        
        this.api.events.emit('snake-game-paused', { state: this.gameState.getState() });
    }

    resumeGame() {
        if (!this.gameState.isRunning) {
            this.gameState.isRunning = true;
            this.startGameLoop();
            this.api.events.emit('snake-game-resumed', { state: this.gameState.getState() });
        }
    }

    restartGame() {
        this.pauseGame();
        this.gameState.reset();
        this.gameState.isRunning = true;
        this.startGameLoop();
        
        this.api.events.emit('snake-game-restarted', { 
            state: this.gameState.getState(),
            settings: this settings 
        });
    }

    startGameLoop() {
        const gameLoop = () => {
            if (!this.gameState.isRunning) return;
            
            // Update game state
            this.gameState.update();
            
            // Check for game over
            if (this.gameState.isGameOver) {
                this.handleGameOver();
                return;
            }
            
            // Emit game state update
            this.api.events.emit('snake-game-update', { 
                state: this.gameState.getState(),
                score: this.gameState.score
            });
            
            // Schedule next update
            this.gameLoop = setTimeout(gameLoop, this.getSpeed());
        };
        
        gameLoop();
    }

    getSpeed() {
        const speeds = {
            'easy': 200,
            'medium': 150,
            'hard': 100,
            'extreme': 75
        };
        
        return speeds[this.settings.difficulty] || 150;
    }

    async handleGameOver() {
        this.gameState.isRunning = false;
        
        // Save high score if applicable
        if (this.gameState.score > 0) {
            await this.saveHighScore(this.gameState.score, this.settings.difficulty);
        }
        
        // Play sound effect if enabled
        if (this.settings.soundEnabled) {
            this.playSound('game-over');
        }
        
        this.api.events.emit('snake-game-over', { 
            score: this.gameState.score,
            highScores: this.highScores,
            state: this.gameState.getState()
        });
    }

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.api.events.emit('snake-settings-updated', { settings: this.settings });
    }

    async saveHighScore(score, difficulty) {
        const newScore = {
            score,
            difficulty,
            timestamp: Date.now(),
            id: Date.now()
        };
        
        this.highScores.push(newScore);
        this.highScores.sort((a, b) => b.score - a.score);
        this.highScores = this.highScores.slice(0, 50); // Keep top 50
        
        await this.api.storage.set('snake-high-scores', this.highScores);
        
        this.api.events.emit('snake-high-score-saved', { 
            newScore,
            allScores: this.highScores
        });
    }

    async saveSettings() {
        await this.api.storage.set('snake-settings', this.settings);
    }

    async saveHighScores() {
        await this.api.storage.set('snake-high-scores', this.highScores);
    }

    async loadSettings() {
        const savedSettings = await this.api.storage.get('snake-settings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...savedSettings };
        }
    }

    async loadHighScores() {
        const savedScores = await this.api.storage.get('snake-high-scores');
        if (savedScores) {
            this.highScores = savedScores;
        }
    }

    playSound(type) {
        // Audio implementation would go here
        // For now, just emit sound event for renderer to handle
        this.api.events.emit('snake-sound', { type });
    }

    async onUninstall() {
        // Clean up all stored data
        await this.api.storage.clear('snake-high-scores');
        await this.api.storage.clear('snake-settings');
        await this.api.storage.clear('snake-state');
        
        return true;
    }
}

class GameState {
    constructor() {
        this.width = 20;
        this.height = 20;
        this.snake = [];
        this.food = null;
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.isRunning = false;
        this.isGameOver = false;
        this.growCounter = 0;
    }

    initialize(width, height) {
        this.width = width;
        this.height = height;
        this.reset();
    }

    reset() {
        // Initialize snake in center
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        
        this.snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.isGameOver = false;
        this.growCounter = 0;
        
        // Generate first food
        this.generateFood();
    }

    update() {
        if (!this.isRunning || this.isGameOver) return;
        
        // Update direction
        this.direction = this.nextDirection;
        
        // Calculate new head position
        const head = { ...this.snake[0] };
        
        switch (this.direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // Check wall collision
        if (head.x < 0 || head.x >= this.width || 
            head.y < 0 || head.y >= this.height) {
            this.isGameOver = true;
            return;
        }
        
        // Check self collision
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.isGameOver = true;
                return;
            }
        }
        
        // Add new head
        this.snake.unshift(head);
        
        // Check food collision
        if (this.food && head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.growCounter += 3; // Grow by 3 segments
            this.generateFood();
        } else if (this.growCounter > 0) {
            this.growCounter--;
        } else {
            this.snake.pop(); // Remove tail if not growing
        }
    }

    generateFood() {
        const availablePositions = [];
        
        // Find all available positions (not occupied by snake)
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                if (!this.isSnakeAt(x, y)) {
                    availablePositions.push({ x, y });
                }
            }
        }
        
        if (availablePositions.length > 0) {
            const randomIndex = Math.floor(Math.random() * availablePositions.length);
            this.food = availablePositions[randomIndex];
        } else {
            // Game won!
            this.isGameOver = true;
        }
    }

    isSnakeAt(x, y) {
        return this.snake.some(segment => segment.x === x && segment.y === y);
    }

    setDirection(newDirection) {
        // Prevent reversing into self
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        
        if (opposites[this.direction] !== newDirection) {
            this.nextDirection = newDirection;
        }
    }

    getState() {
        return {
            snake: [...this.snake],
            food: this.food,
            direction: this.direction,
            score: this.score,
            isRunning: this.isRunning,
            isGameOver: this.isGameOver,
            width: this.width,
            height: this.height,
            grid: this.generateGrid()
        };
    }

    generateGrid() {
        const grid = [];
        
        for (let y = 0; y < this.height; y++) {
            grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                if (this.isSnakeAt(x, y)) {
                    grid[y][x] = 'snake';
                } else if (this.food && this.food.x === x && this.food.y === y) {
                    grid[y][x] = 'food';
                } else {
                    grid[y][x] = 'empty';
                }
            }
        }
        
        return grid;
    }
}

// Export plugin
module.exports = SnakeGamePlugin;