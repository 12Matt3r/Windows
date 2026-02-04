# Sample Demonstration Plugins Documentation

## Overview
This document describes the three sample demonstration plugins created to showcase the Plugin System capabilities of Windows 97 Ultimate. These plugins demonstrate different permission levels, categories, and functionalities.

## Sample Plugins

### 1. Windows Calculator Pro (Productivity Category)
**Path**: `/plugins/sample-plugins/calculator-pro/`

**Description**: Enhanced scientific calculator with advanced mathematical functions, unit conversions, and historical calculations.

**Features**:
- Basic arithmetic operations (+, -, *, /, ^, %)
- Scientific functions (sin, cos, tan, log, ln, sqrt, factorial)
- Unit conversions (temperature, length)
- Memory functions (MS, MR, M+, MC)
- Calculation history with 50 entries
- Multiple display modes (Basic, Scientific, Converter)
- Windows 97 themed interface
- Persistent data storage

**Permissions Used**:
- `storage` (required) - for saving history and settings
- `memory` (optional) - for memory functions
- `localization` (optional) - for unit conversions
- `mathematical-computations` (optional) - for complex calculations

**File Structure**:
- `manifest.json` - Plugin metadata and configuration
- `index.js` - Main process with calculator engine
- `renderer.js` - React UI component
- `icon.svg` - Calculator icon with "PRO" badge

**API Integration**:
- Registers `calculator` service for other plugins
- Emits `calculator-history-updated` events
- Emits `calculator-memory-updated` events
- Uses storage for persistent data

---

### 2. Retro Snake Game (Games Category)
**Path**: `/plugins/sample-plugins/snake-game/`

**Description**: Classic Snake game with authentic retro graphics, multiple difficulty levels, and high score tracking.

**Features**:
- Classic Snake gameplay mechanics
- Multiple difficulty levels (Easy, Medium, Hard, Extreme)
- High score tracking and persistence
- Multiple themes (Classic, Modern, Dark)
- Real-time game loop with configurable speed
- Keyboard controls (Arrow keys, Space, Enter)
- Game state management (Running, Paused, Game Over)
- Sound effects support (when audio permission granted)

**Permissions Used**:
- `storage` (required) - for saving scores and settings
- `animation` (required) - for game loop and rendering
- `audio` (optional) - for sound effects
- `user-input` (optional) - for keyboard controls

**File Structure**:
- `manifest.json` - Plugin metadata and configuration
- `index.js` - Main process with game engine and state management
- `renderer.js` - React UI component with game controls
- `icon.svg` - Snake and food icon with retro badge

**API Integration**:
- Registers `snake-game` service for external access
- Emits game state events (`snake-game-started`, `snake-game-update`, etc.)
- Uses real-time event system for game loop
- Provides high score management APIs

---

### 3. Desktop Theme Manager (Themes Category)
**Path**: `/plugins/sample-plugins/theme-manager/`

**Description**: Professional desktop theme management system with custom wallpapers, color schemes, and visual effects.

**Features**:
- Multiple built-in themes (Windows 95 Classic, Windows 98 Enhanced, Modern Dark, Retro Gaming)
- Wallpaper management with categories (Nature, Abstract, Space, Custom)
- Custom color scheme creation and application
- Wallpaper slideshow with auto-change functionality
- Theme import/export capabilities
- Real-time theme preview
- Desktop integration API
- Transition effects between themes

**Permissions Used**:
- `storage` (required) - for saving themes and settings
- `filesystem-access` (required) - for wallpaper file operations
- `desktop-integration` (required) - for applying themes to desktop
- `background-tasks` (optional) - for slideshow automation
- `network` (optional) - for downloading online wallpapers

**File Structure**:
- `manifest.json` - Plugin metadata and configuration
- `index.js` - Main process with theme engine and management
- `renderer.js` - React UI component with theme controls
- `icon.svg` - Theme/palette icon with settings gear

**API Integration**:
- Registers `theme-manager` service for external access
- Uses `desktop-integration` API for theme application
- Emits theme change events
- Provides theme export/import functionality
- Implements slideshow management

---

## Integration with Plugin Store

### Installing Sample Plugins
These plugins are ready to be integrated into the Plugin Store UI:

1. **Plugin Detection**: The Plugin Store will automatically detect these plugins in the `plugins/sample-plugins/` directory
2. **Category Display**: Each plugin will appear in its respective category:
   - Calculator Pro → Productivity
   - Snake Game → Games  
   - Theme Manager → Themes
3. **Permission Display**: The Plugin Store will show the required and optional permissions
4. **Installation Process**: Users can install, enable, disable, and uninstall these plugins

### Plugin Store Integration Code
Add these plugins to the Plugin Store by copying the sample plugin directories to the main plugins folder:

```bash
# Copy sample plugins to main plugins directory
cp -r /plugins/sample-plugins/* /workspace/windows97-ultimate/plugins/
```

### Plugin Manifest Validation
The Plugin Store will validate each manifest.json against the PluginAPI schema:

- ✅ Valid name, version, and author
- ✅ Proper category assignment
- ✅ Required and optional permissions defined
- ✅ Entry points specified (main, renderer)
- ✅ Icon files present
- ✅ Compatibility version range

---

## Plugin Architecture Demonstrations

### Permission Levels
The three plugins demonstrate different permission requirements:

1. **Low Permissions** (Snake Game):
   - Required: storage, animation
   - Optional: audio, user-input
   - Minimal system access

2. **Medium Permissions** (Calculator Pro):
   - Required: storage
   - Optional: memory, localization, mathematical-computations
   - Moderate system access

3. **High Permissions** (Theme Manager):
   - Required: storage, filesystem-access, desktop-integration
   - Optional: background-tasks, network
   - Maximum system access

### Service Registration
All plugins register services that can be used by other plugins:

```javascript
// Calculator Pro - Basic math service
this.api.services.register('calculator', {
    basic: (a, b, operator) => this.calculator.basic(a, b, operator),
    scientific: (value, func) => this.calculator.scientific(value, func),
    convert: (value, from, to) => this.calculator.convert(value, from, to)
});

// Snake Game - Game service
this.api.services.register('snake-game', {
    getState: () => this.gameState.getState(),
    getHighScores: () => this.highScores.slice(0, 10),
    getSettings: () => this.settings,
    pause: () => this.pauseGame()
});

// Theme Manager - Theme service  
this.api.services.register('theme-manager', {
    getThemes: () => Array.from(this.themes.values()),
    getWallpapers: (category) => this.getWallpapersByCategory(category),
    applyTheme: (themeId) => this.applyTheme(themeId),
    exportTheme: (themeId) => this.exportTheme(themeId)
});
```

### Event System Usage
All plugins use the event system for real-time communication:

```javascript
// Calculator Pro - History tracking
this.api.events.on('calculate', this.handleCalculation.bind(this));
this.api.events.emit('calculator-history-updated', { history: this.history });

// Snake Game - Game state updates
this.api.events.on('snake-start', this.handleGameStart.bind(this));
this.api.events.emit('snake-game-update', { 
    state: this.gameState.getState(),
    score: this.gameState.score
});

// Theme Manager - Theme changes
this.api.events.on('theme-change', this.handleThemeChange.bind(this));
this.api.events.emit('theme-applied', {
    theme: theme,
    previousTheme: this.currentTheme
});
```

### Data Persistence
All plugins demonstrate different data persistence patterns:

1. **Calculator Pro**: 
   - History: Array of calculation objects
   - Memory: Single numeric value
   - Settings: Configuration object

2. **Snake Game**:
   - High Scores: Array with ranking
   - Settings: Gameplay preferences
   - Game State: Current session data

3. **Theme Manager**:
   - Themes: Map of theme objects
   - Wallpapers: Map of wallpaper arrays by category
   - Current State: Active theme and wallpaper

---

## Testing and Validation

### Manual Testing Checklist
- [ ] Plugin loads without errors
- [ ] All permissions requested appropriately
- [ ] UI components render correctly
- [ ] Event system works properly
- [ ] Data persistence functions
- [ ] Service registration successful
- [ ] Plugin Store integration works

### Automated Testing
Each plugin includes comprehensive error handling:
- Permission validation before critical operations
- Try-catch blocks around async operations
- Graceful degradation when permissions denied
- Proper cleanup on uninstall

---

## Future Enhancements

### Potential Additions
1. **More Sample Plugins**: 
   - Text Editor (productivity)
   - Image Viewer (media)
   - Music Player (multimedia)
   - File Manager (system)

2. **Plugin Dependencies**: 
   - Calculator using Math service plugin
   - Snake game using Sound service plugin

3. **Advanced Features**:
   - Plugin marketplace integration
   - Automatic plugin updates
   - Plugin rating and review system
   - Community plugin sharing

---

## Conclusion

These three sample plugins demonstrate the full capabilities of the Windows 97 Ultimate Plugin System:

- **Diverse Categories**: Productivity, Games, and Themes
- **Permission Gradients**: From minimal to extensive system access
- **Service Integration**: APIs that other plugins can consume
- **Event-Driven Architecture**: Real-time communication between components
- **Persistent Data Storage**: Proper state management and recovery
- **Windows 97 Theming**: Authentic retro UI design
- **Professional Quality**: Production-ready code with error handling

The plugins serve as both functional applications and examples for plugin developers, showcasing best practices in plugin architecture, security, and user experience design.