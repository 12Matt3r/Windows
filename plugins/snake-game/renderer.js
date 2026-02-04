/**
 * Retro Snake Game - Renderer Process
 * User interface for the classic Snake game
 */

const React = require('react');
const { useEffect, useState, useCallback } = React;
const { PluginAPI } = require('../../../src/types/plugin');

const SnakeGame = () => {
    const [game, setGame] = useState(null);
    const [gameState, setGameState] = useState(null);
    const [highScores, setHighScores] = useState([]);
    const [settings, setSettings] = useState({
        difficulty: 'medium',
        speed: 150,
        soundEnabled: true,
        showGrid: false,
        theme: 'classic'
    });
    const [showHighScores, setShowHighScores] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [currentScore, setCurrentScore] = useState(0);

    const { PluginAPI } = require('../../../src/types/plugin');

    useEffect(() => {
        // Initialize game service
        const initGame = async () => {
            try {
                const api = await PluginAPI.getInstance();
                
                // Get game service
                const gameService = api.services.get('snake-game');
                if (gameService) {
                    setGame(gameService);
                }
                
                // Load initial data
                setHighScores(gameService.getHighScores());
                setSettings(gameService.getSettings());
                
                // Set up event listeners
                api.events.on('snake-game-started', (event) => {
                    setGameState(event.data.state);
                    setSettings(event.data.settings);
                    setCurrentScore(0);
                });
                
                api.events.on('snake-game-update', (event) => {
                    setGameState(event.data.state);
                    setCurrentScore(event.data.score);
                });
                
                api.events.on('snake-game-paused', (event) => {
                    setGameState(event.data.state);
                });
                
                api.events.on('snake-game-resumed', (event) => {
                    setGameState(event.data.state);
                });
                
                api.events.on('snake-game-restarted', (event) => {
                    setGameState(event.data.state);
                    setSettings(event.data.settings);
                    setCurrentScore(0);
                });
                
                api.events.on('snake-game-over', (event) => {
                    setGameState(event.data.state);
                    setHighScores(event.data.highScores);
                });
                
                api.events.on('snake-high-score-saved', (event) => {
                    setHighScores(event.data.allScores);
                });
                
                api.events.on('snake-settings-updated', (event) => {
                    setSettings(event.data.settings);
                });
                
                api.events.on('snake-sound', (event) => {
                    // Handle sound playback
                    playSound(event.data.type);
                });
                
            } catch (error) {
                console.error('Failed to initialize snake game:', error);
            }
        };
        
        initGame();
        
        // Set up keyboard controls
        const handleKeyPress = (event) => {
            if (!gameState || !gameState.isRunning) return;
            
            switch (event.key) {
                case 'ArrowUp':
                    event.preventDefault();
                    game.setDirection('up');
                    break;
                case 'ArrowDown':
                    event.preventDefault();
                    game.setDirection('down');
                    break;
                case 'ArrowLeft':
                    event.preventDefault();
                    game.setDirection('left');
                    break;
                case 'ArrowRight':
                    event.preventDefault();
                    game.setDirection('right');
                    break;
                case ' ':
                    event.preventDefault();
                    handlePause();
                    break;
                case 'Enter':
                    event.preventDefault();
                    if (gameState.isGameOver) {
                        handleRestart();
                    }
                    break;
            }
        };
        
        window.addEventListener('keydown', handleKeyPress);
        
        return () => {
            window.removeEventListener('keydown', handleKeyPress);
        };
    }, [gameState]);

    const handleStart = () => {
        if (game) {
            game.start();
        }
    };

    const handlePause = () => {
        if (game) {
            game.pause();
        }
    };

    const handleRestart = () => {
        if (game) {
            game.restart();
        }
    };

    const handleDifficultyChange = (difficulty) => {
        if (game) {
            game.updateSettings({ difficulty });
        }
    };

    const playSound = (type) => {
        // Sound implementation would go here
        // For now, just log the sound request
        console.log(`Playing sound: ${type}`);
    };

    const getCellColor = (cellType) => {
        const themes = {
            classic: {
                snake: '#00FF00',
                food: '#FF0000',
                empty: '#000000',
                grid: '#333333'
            },
            modern: {
                snake: '#4A90E2',
                food: '#E94B3C',
                empty: '#FFFFFF',
                grid: '#CCCCCC'
            },
            dark: {
                snake: '#7ED321',
                food: '#F5A623',
                empty: '#1A1A1A',
                grid: '#333333'
            }
        };
        
        const theme = themes[settings.theme] || themes.classic;
        return theme[cellType] || theme.empty;
    };

    const renderGameGrid = () => {
        if (!gameState || !gameState.grid) {
            return <div className="text-center text-white">Game not started</div>;
        }
        
        return (
            <div className="game-grid">
                {gameState.grid.map((row, y) => (
                    <div key={y} className="grid-row flex">
                        {row.map((cell, x) => (
                            <div
                                key={x}
                                className="game-cell"
                                style={{
                                    width: '16px',
                                    height: '16px',
                                    backgroundColor: getCellColor(cell),
                                    border: settings.showGrid ? '1px solid #333' : 'none',
                                    display: 'inline-block',
                                    margin: '0'
                                }}
                            />
                        ))}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="snake-game bg-gray-800 text-white p-4 font-mono" style={{ fontFamily: 'Courier New, monospace' }}>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">🐍 Retro Snake Game</h2>
                <div className="text-lg">
                    Score: <span className="text-yellow-400">{currentScore}</span>
                </div>
            </div>
            
            {/* Game Controls */}
            <div className="flex gap-2 mb-4">
                {!gameState?.isRunning && !gameState?.isGameOver && (
                    <button
                        className="bg-green-600 hover:bg-green-700 px-4 py-2 text-sm font-bold"
                        onClick={handleStart}
                    >
                        ▶️ Start Game
                    </button>
                )}
                
                {gameState?.isRunning && (
                    <button
                        className="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 text-sm font-bold"
                        onClick={handlePause}
                    >
                        ⏸️ Pause (Space)
                    </button>
                )}
                
                <button
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 text-sm font-bold"
                    onClick={handleRestart}
                >
                    🔄 Restart
                </button>
                
                <button
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-bold"
                    onClick={() => setShowHighScores(!showHighScores)}
                >
                    🏆 High Scores
                </button>
                
                <button
                    className="bg-purple-600 hover:bg-purple-700 px-4 py-2 text-sm font-bold"
                    onClick={() => setShowSettings(!showSettings)}
                >
                    ⚙️ Settings
                </button>
            </div>
            
            {/* Game Area */}
            <div className="flex justify-center mb-4">
                <div className="border-4 border-gray-600 p-2 bg-black">
                    {renderGameGrid()}
                </div>
            </div>
            
            {/* Game Status */}
            <div className="text-center mb-4">
                {gameState?.isGameOver && (
                    <div className="text-red-400 font-bold text-lg">
                        🎮 Game Over! Press Enter to restart
                    </div>
                )}
                {!gameState?.isRunning && !gameState?.isGameOver && (
                    <div className="text-blue-400">
                        🎯 Press Start Game to begin
                    </div>
                )}
                {gameState?.isRunning && (
                    <div className="text-green-400">
                        🎮 Use Arrow Keys to control the snake
                    </div>
                )}
            </div>
            
            {/* High Scores Panel */}
            {showHighScores && (
                <div className="bg-gray-700 p-4 mb-4 rounded">
                    <h3 className="text-lg font-bold mb-2">🏆 High Scores</h3>
                    <div className="grid grid-cols-4 gap-2 text-sm">
                        <div className="font-bold">Rank</div>
                        <div className="font-bold">Score</div>
                        <div className="font-bold">Difficulty</div>
                        <div className="font-bold">Date</div>
                        
                        {highScores.slice(0, 10).map((score, index) => (
                            <React.Fragment key={score.id}>
                                <div>#{index + 1}</div>
                                <div className="text-yellow-400">{score.score}</div>
                                <div className="text-blue-400">{score.difficulty}</div>
                                <div className="text-gray-400">
                                    {new Date(score.timestamp).toLocaleDateString()}
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Settings Panel */}
            {showSettings && (
                <div className="bg-gray-700 p-4 rounded">
                    <h3 className="text-lg font-bold mb-4">⚙️ Game Settings</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                        {/* Difficulty */}
                        <div>
                            <label className="block text-sm font-bold mb-2">Difficulty</label>
                            <div className="flex gap-2">
                                {['easy', 'medium', 'hard', 'extreme'].map(diff => (
                                    <button
                                        key={diff}
                                        className={`px-2 py-1 text-xs ${
                                            settings.difficulty === diff 
                                                ? 'bg-blue-600 text-white' 
                                                : 'bg-gray-600 text-gray-300'
                                        }`}
                                        onClick={() => handleDifficultyChange(diff)}
                                    >
                                        {diff.charAt(0).toUpperCase() + diff.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        {/* Theme */}
                        <div>
                            <label className="block text-sm font-bold mb-2">Theme</label>
                            <select
                                className="bg-gray-600 text-white px-2 py-1 text-sm"
                                value={settings.theme}
                                onChange={(e) => setSettings(prev => ({ ...prev, theme: e.target.value }))}
                            >
                                <option value="classic">Classic (Green)</option>
                                <option value="modern">Modern (Blue)</option>
                                <option value="dark">Dark (Dark)</option>
                            </select>
                        </div>
                        
                        {/* Grid Display */}
                        <div>
                            <label className="flex items-center text-sm">
                                <input
                                    type="checkbox"
                                    checked={settings.showGrid}
                                    onChange={(e) => setSettings(prev => ({ ...prev, showGrid: e.target.checked }))}
                                    className="mr-2"
                                />
                                Show Grid Lines
                            </label>
                        </div>
                        
                        {/* Sound */}
                        <div>
                            <label className="flex items-center text-sm">
                                <input
                                    type="checkbox"
                                    checked={settings.soundEnabled}
                                    onChange={(e) => setSettings(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                                    className="mr-2"
                                />
                                Sound Effects
                            </label>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Instructions */}
            <div className="text-xs text-gray-400 mt-4 border-t border-gray-600 pt-2">
                <div><strong>Controls:</strong> Arrow Keys to move • Space to pause • Enter to restart</div>
                <div><strong>Goal:</strong> Eat red food to grow and increase score. Don't hit walls or yourself!</div>
                <div><strong>Scoring:</strong> +10 points per food • Longer snake = higher final score</div>
            </div>
        </div>
    );
};

module.exports = SnakeGame;