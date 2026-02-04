/**
 * Desktop Theme Manager - Main Process
 * Professional desktop theme management with wallpapers and color schemes
 */

const { PluginAPI } = require('../../../src/types/plugin');

class ThemeManagerPlugin {
    constructor() {
        this.api = null;
        this.themes = new Map();
        this.wallpapers = new Map();
        this.currentTheme = null;
        this.currentWallpaper = null;
        this.wallpaperTimer = null;
        this.settings = {
            defaultCategory: 'nature',
            autoChange: false,
            changeInterval: 300, // 5 minutes
            enableTransitions: true,
            previewMode: 'full'
        };
        this.transitionEffects = {
            fade: { duration: 1000, type: 'opacity' },
            slide: { duration: 800, type: 'slide' },
            zoom: { duration: 1200, type: 'zoom' },
            none: { duration: 0, type: 'none' }
        };
    }

    async onLoad(api) {
        this.api = api;
        
        // Request all necessary permissions
        await api.permissions.request([
            'storage', 'filesystem-access', 'desktop-integration', 
            'background-tasks', 'network'
        ]);
        
        // Initialize theme system
        await this.initializeThemeSystem();
        
        // Set up event listeners
        api.events.on('theme-change', this.handleThemeChange.bind(this));
        api.events.on('wallpaper-change', this.handleWallpaperChange.bind(this));
        api.events.on('color-scheme-change', this.handleColorSchemeChange.bind(this));
        api.events.on('wallpaper-auto-change', this.handleAutoWallpaperChange.bind(this));
        api.events.on('theme-import', this.handleThemeImport.bind(this));
        api.events.on('theme-export', this.handleThemeExport.bind(this));
        api.events.on('custom-wallpaper-add', this.handleCustomWallpaperAdd.bind(this));
        
        return true;
    }

    async onEnable() {
        // Register theme management service
        this.api.services.register('theme-manager', {
            getThemes: () => Array.from(this.themes.values()),
            getWallpapers: (category) => this.getWallpapersByCategory(category),
            getCurrentTheme: () => this.currentTheme,
            getCurrentWallpaper: () => this.currentWallpaper,
            applyTheme: (themeId) => this.applyTheme(themeId),
            applyWallpaper: (wallpaperId) => this.applyWallpaper(wallpaperId),
            createCustomTheme: (themeData) => this.createCustomTheme(themeData),
            exportTheme: (themeId) => this.exportTheme(themeId),
            importTheme: (themeData) => this.importTheme(themeData),
            getSettings: () => this.settings,
            updateSettings: (settings) => this.updateSettings(settings),
            startWallpaperSlideshow: () => this.startSlideshow(),
            stopWallpaperSlideshow: () => this.stopSlideshow()
        });
        
        // Register configuration
        this.api.config.register('theme-manager', this.settings);
        
        // Load saved data
        await this.loadThemes();
        await this.loadWallpapers();
        await this.loadSettings();
        
        return true;
    }

    async onDisable() {
        // Save current state
        await this.saveSettings();
        await this.saveCurrentTheme();
        
        // Stop slideshow if running
        this.stopSlideshow();
        
        // Unregister services
        this.api.services.unregister('theme-manager');
        
        return true;
    }

    async initializeThemeSystem() {
        // Initialize built-in themes
        this.initializeBuiltInThemes();
        
        // Initialize built-in wallpapers
        await this.initializeBuiltInWallpapers();
        
        // Load saved state
        await this.loadCurrentTheme();
    }

    initializeBuiltInThemes() {
        // Windows 95 Classic Theme
        const windows95Theme = {
            id: 'windows95-classic',
            name: 'Windows 95 Classic',
            category: 'classic',
            description: 'Authentic Windows 95 visual style with beige colors and pixelated elements',
            colors: {
                primary: '#C0C0C0',
                secondary: '#808080',
                accent: '#000080',
                background: '#C0C0C0',
                text: '#000000',
                titleBar: '#000080',
                titleBarText: '#FFFFFF'
            },
            fonts: {
                primary: 'MS Sans Serif',
                secondary: 'MS Sans Serif',
                monospace: 'Courier New'
            },
            effects: {
                shadows: true,
                gradients: false,
                animations: 'subtle'
            },
            builtIn: true
        };
        
        // Windows 98 Enhanced Theme
        const windows98Theme = {
            id: 'windows98-enhanced',
            name: 'Windows 98 Enhanced',
            category: 'classic',
            description: 'Enhanced Windows 98 theme with modern improvements and smoother elements',
            colors: {
                primary: '#C0C0C0',
                secondary: '#A0A0A0',
                accent: '#0066CC',
                background: '#F0F0F0',
                text: '#000000',
                titleBar: '#0066CC',
                titleBarText: '#FFFFFF'
            },
            fonts: {
                primary: 'MS Sans Serif',
                secondary: 'MS Sans Serif',
                monospace: 'Courier New'
            },
            effects: {
                shadows: true,
                gradients: true,
                animations: 'smooth'
            },
            builtIn: true
        };
        
        // Modern Dark Theme
        const darkTheme = {
            id: 'modern-dark',
            name: 'Modern Dark',
            category: 'modern',
            description: 'Contemporary dark theme with elegant color schemes and subtle effects',
            colors: {
                primary: '#2C2C2C',
                secondary: '#404040',
                accent: '#00A0E0',
                background: '#1A1A1A',
                text: '#FFFFFF',
                titleBar: '#0078D4',
                titleBarText: '#FFFFFF'
            },
            fonts: {
                primary: 'Segoe UI',
                secondary: 'Segoe UI',
                monospace: 'Consolas'
            },
            effects: {
                shadows: true,
                gradients: true,
                animations: 'smooth'
            },
            builtIn: true
        };
        
        // Retro Gaming Theme
        const retroGamingTheme = {
            id: 'retro-gaming',
            name: 'Retro Gaming',
            category: 'gaming',
            description: 'Nostalgic gaming theme with vibrant colors and pixel art inspired elements',
            colors: {
                primary: '#8B5A2B',
                secondary: '#A0522D',
                accent: '#FF6600',
                background: '#2F1B14',
                text: '#00FF00',
                titleBar: '#FF6600',
                titleBarText: '#000000'
            },
            fonts: {
                primary: 'Courier New',
                secondary: 'Courier New',
                monospace: 'Courier New'
            },
            effects: {
                shadows: false,
                gradients: false,
                animations: 'none'
            },
            builtIn: true
        };
        
        // Add themes to collection
        this.themes.set(windows95Theme.id, windows95Theme);
        this.themes.set(windows98Theme.id, windows98Theme);
        this.themes.set(darkTheme.id, darkTheme);
        this.themes.set(retroGamingTheme.id, retroGamingTheme);
    }

    async initializeBuiltInWallpapers() {
        // Nature Category
        const natureWallpapers = [
            {
                id: 'forest-sunset',
                name: 'Forest Sunset',
                category: 'nature',
                description: 'Beautiful forest scene at sunset with golden light filtering through trees',
                thumbnail: 'wallpapers/nature/forest-sunset-thumb.jpg',
                fullSize: 'wallpapers/nature/forest-sunset.jpg',
                colors: ['#FF6B35', '#F7931E', '#FFD23F', '#06D6A0'],
                tags: ['forest', 'sunset', 'nature', 'golden'],
                builtIn: true
            },
            {
                id: 'mountain-lake',
                name: 'Mountain Lake',
                category: 'nature',
                description: 'Serene mountain lake with snow-capped peaks and crystal clear water',
                thumbnail: 'wallpapers/nature/mountain-lake-thumb.jpg',
                fullSize: 'wallpapers/nature/mountain-lake.jpg',
                colors: ['#003459', '#007EA7', '#00A8E8', '#F0F8FF'],
                tags: ['mountain', 'lake', 'snow', 'water'],
                builtIn: true
            }
        ];
        
        // Abstract Category
        const abstractWallpapers = [
            {
                id: 'geometric-gradient',
                name: 'Geometric Gradient',
                category: 'abstract',
                description: 'Modern geometric patterns with smooth gradient transitions',
                thumbnail: 'wallpapers/abstract/geometric-gradient-thumb.jpg',
                fullSize: 'wallpapers/abstract/geometric-gradient.jpg',
                colors: ['#667eea', '#764ba2', '#f093fb', '#f5576c'],
                tags: ['geometric', 'gradient', 'modern', 'abstract'],
                builtIn: true
            },
            {
                id: 'minimalist-waves',
                name: 'Minimalist Waves',
                category: 'abstract',
                description: 'Clean minimalist waves with subtle color variations',
                thumbnail: 'wallpapers/abstract/minimalist-waves-thumb.jpg',
                fullSize: 'wallpapers/abstract/minimalist-waves.jpg',
                colors: ['#1e3c72', '#2a5298', '#4facfe', '#00f2fe'],
                tags: ['minimalist', 'waves', 'clean', 'blue'],
                builtIn: true
            }
        ];
        
        // Space Category
        const spaceWallpapers = [
            {
                id: 'deep-space',
                name: 'Deep Space',
                category: 'space',
                description: 'Deep space scene with nebula and distant galaxies',
                thumbnail: 'wallpapers/space/deep-space-thumb.jpg',
                fullSize: 'wallpapers/space/deep-space.jpg',
                colors: ['#000428', '#004e92', '#6a11cb', '#2575fc'],
                tags: ['space', 'nebula', 'galaxy', 'cosmic'],
                builtIn: true
            }
        ];
        
        // Add wallpapers to collection
        [...natureWallpapers, ...abstractWallpapers, ...spaceWallpapers].forEach(wallpaper => {
            if (!this.wallpapers.has(wallpaper.category)) {
                this.wallpapers.set(wallpaper.category, []);
            }
            this.wallpapers.get(wallpaper.category).push(wallpaper);
        });
    }

    handleThemeChange(event) {
        const { themeId } = event.data;
        this.applyTheme(themeId);
    }

    handleWallpaperChange(event) {
        const { wallpaperId } = event.data;
        this.applyWallpaper(wallpaperId);
    }

    handleColorSchemeChange(event) {
        const { colors } = event.data;
        this.applyColorScheme(colors);
    }

    handleAutoWallpaperChange(event) {
        if (this.settings.autoChange) {
            this.nextWallpaper();
        }
    }

    handleThemeImport(event) {
        const { themeData } = event.data;
        this.importTheme(themeData);
    }

    handleThemeExport(event) {
        const { themeId } = event.data;
        this.exportTheme(themeId);
    }

    handleCustomWallpaperAdd(event) {
        const { wallpaperData } = event.data;
        this.addCustomWallpaper(wallpaperData);
    }

    async applyTheme(themeId) {
        const theme = this.themes.get(themeId);
        if (!theme) return false;
        
        this.currentTheme = theme;
        
        // Apply theme colors to desktop
        await this.api.desktopIntegration.applyTheme({
            colors: theme.colors,
            fonts: theme.fonts,
            effects: theme.effects
        });
        
        // Emit theme applied event
        this.api.events.emit('theme-applied', {
            theme: theme,
            previousTheme: this.currentTheme
        });
        
        return true;
    }

    async applyWallpaper(wallpaperId) {
        // Find wallpaper across all categories
        let foundWallpaper = null;
        for (const [category, wallpapers] of this.wallpapers.entries()) {
            foundWallpaper = wallpapers.find(w => w.id === wallpaperId);
            if (foundWallpaper) break;
        }
        
        if (!foundWallpaper) return false;
        
        this.currentWallpaper = foundWallpaper;
        
        // Apply wallpaper to desktop
        await this.api.desktopIntegration.setWallpaper({
            imageUrl: foundWallpaper.fullSize,
            fitMode: 'cover',
            transition: this.settings.enableTransitions ? 'fade' : 'none'
        });
        
        // Emit wallpaper applied event
        this.api.events.emit('wallpaper-applied', {
            wallpaper: foundWallpaper,
            previousWallpaper: this.currentWallpaper
        });
        
        return true;
    }

    async applyColorScheme(colors) {
        if (this.currentTheme) {
            this.currentTheme.colors = { ...this.currentTheme.colors, ...colors };
            await this.applyTheme(this.currentTheme.id);
        }
    }

    getWallpapersByCategory(category) {
        return this.wallpapers.get(category) || [];
    }

    createCustomTheme(themeData) {
        const themeId = `custom-${Date.now()}`;
        const customTheme = {
            id: themeId,
            name: themeData.name,
            category: 'custom',
            description: themeData.description || 'Custom user theme',
            colors: themeData.colors,
            fonts: themeData.fonts || this.currentTheme?.fonts,
            effects: themeData.effects || this.currentTheme?.effects,
            builtIn: false,
            createdAt: Date.now()
        };
        
        this.themes.set(themeId, customTheme);
        return customTheme;
    }

    async exportTheme(themeId) {
        const theme = this.themes.get(themeId);
        if (!theme) return null;
        
        const exportData = {
            ...theme,
            exportDate: Date.now(),
            version: '1.0.0'
        };
        
        // Save export data
        await this.api.storage.set(`theme-export-${themeId}`, exportData);
        
        this.api.events.emit('theme-exported', {
            theme: exportData,
            themeId
        });
        
        return exportData;
    }

    async importTheme(themeData) {
        const themeId = `imported-${Date.now()}`;
        const importedTheme = {
            ...themeData,
            id: themeId,
            category: 'imported',
            builtIn: false,
            importedAt: Date.now()
        };
        
        this.themes.set(themeId, importedTheme);
        
        this.api.events.emit('theme-imported', {
            theme: importedTheme,
            themeId
        });
        
        return importedTheme;
    }

    addCustomWallpaper(wallpaperData) {
        const wallpaperId = `custom-${Date.now()}`;
        const customWallpaper = {
            id: wallpaperId,
            name: wallpaperData.name,
            category: 'custom',
            description: wallpaperData.description || 'Custom user wallpaper',
            fullSize: wallpaperData.url,
            thumbnail: wallpaperData.thumbnail || wallpaperData.url,
            colors: wallpaperData.colors || [],
            tags: wallpaperData.tags || [],
            builtIn: false,
            uploadedAt: Date.now()
        };
        
        if (!this.wallpapers.has('custom')) {
            this.wallpapers.set('custom', []);
        }
        this.wallpapers.get('custom').push(customWallpaper);
        
        this.api.events.emit('custom-wallpaper-added', {
            wallpaper: customWallpaper,
            wallpaperId
        });
        
        return customWallpaper;
    }

    startSlideshow() {
        if (this.wallpaperTimer) {
            clearTimeout(this.wallpaperTimer);
        }
        
        const nextWallpaper = () => {
            this.nextWallpaper();
            if (this.settings.autoChange) {
                this.wallpaperTimer = setTimeout(nextWallpaper, this.settings.changeInterval * 1000);
            }
        };
        
        nextWallpaper();
    }

    stopSlideshow() {
        if (this.wallpaperTimer) {
            clearTimeout(this.wallpaperTimer);
            this.wallpaperTimer = null;
        }
    }

    nextWallpaper() {
        // Get current category wallpapers
        const categoryWallpapers = this.wallpapers.get(this.settings.defaultCategory) || [];
        if (categoryWallpapers.length === 0) return;
        
        // Find current wallpaper index
        const currentIndex = categoryWallpapers.findIndex(w => w.id === this.currentWallpaper?.id);
        const nextIndex = (currentIndex + 1) % categoryWallpapers.length;
        const nextWallpaper = categoryWallpapers[nextIndex];
        
        this.applyWallpaper(nextWallpaper.id);
    }

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        
        // Handle slideshow settings
        if (newSettings.autoChange !== undefined) {
            if (newSettings.autoChange) {
                this.startSlideshow();
            } else {
                this.stopSlideshow();
            }
        }
        
        this.api.events.emit('theme-settings-updated', { settings: this.settings });
    }

    async saveSettings() {
        await this.api.storage.set('theme-manager-settings', this.settings);
    }

    async saveCurrentTheme() {
        if (this.currentTheme) {
            await this.api.storage.set('theme-manager-current-theme', {
                theme: this.currentTheme,
                wallpaper: this.currentWallpaper
            });
        }
    }

    async loadSettings() {
        const savedSettings = await this.api.storage.get('theme-manager-settings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...savedSettings };
        }
    }

    async loadCurrentTheme() {
        const savedTheme = await this.api.storage.get('theme-manager-current-theme');
        if (savedTheme) {
            // Apply saved theme and wallpaper
            if (savedTheme.theme) {
                this.currentTheme = savedTheme.theme;
            }
            if (savedTheme.wallpaper) {
                this.currentWallpaper = savedTheme.wallpaper;
            }
        }
    }

    async loadThemes() {
        // Load any saved custom themes
        const savedThemes = await this.api.storage.get('theme-manager-custom-themes');
        if (savedThemes) {
            savedThemes.forEach(theme => {
                this.themes.set(theme.id, theme);
            });
        }
    }

    async loadWallpapers() {
        // Load any saved custom wallpapers
        const savedWallpapers = await this.api.storage.get('theme-manager-custom-wallpapers');
        if (savedWallpapers) {
            if (!this.wallpapers.has('custom')) {
                this.wallpapers.set('custom', []);
            }
            this.wallpapers.get('custom').push(...savedWallpapers);
        }
    }

    async onUninstall() {
        // Clean up all stored data
        await this.api.storage.clear('theme-manager-settings');
        await this.api.storage.clear('theme-manager-current-theme');
        await this.api.storage.clear('theme-manager-custom-themes');
        await this.api.storage.clear('theme-manager-custom-wallpapers');
        
        // Reset to default theme
        await this.api.desktopIntegration.applyTheme({
            colors: {
                primary: '#C0C0C0',
                secondary: '#808080',
                accent: '#000080',
                background: '#C0C0C0',
                text: '#000000',
                titleBar: '#000080',
                titleBarText: '#FFFFFF'
            },
            fonts: {
                primary: 'MS Sans Serif',
                secondary: 'MS Sans Serif',
                monospace: 'Courier New'
            },
            effects: {
                shadows: true,
                gradients: false,
                animations: 'subtle'
            }
        });
        
        // Clear wallpaper
        await this.api.desktopIntegration.setWallpaper({
            imageUrl: null
        });
        
        return true;
    }
}

// Export plugin
module.exports = ThemeManagerPlugin;