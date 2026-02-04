/**
 * Desktop Theme Manager - Renderer Process
 * User interface for desktop theme and wallpaper management
 */

const React = require('react');
const { useEffect, useState, useCallback } = React;
const { PluginAPI } = require('../../../src/types/plugin');

const ThemeManager = () => {
    const [themeManager, setThemeManager] = useState(null);
    const [themes, setThemes] = useState([]);
    const [currentTheme, setCurrentTheme] = useState(null);
    const [wallpapers, setWallpapers] = useState([]);
    const [currentWallpaper, setCurrentWallpaper] = useState(null);
    const [settings, setSettings] = useState({
        defaultCategory: 'nature',
        autoChange: false,
        changeInterval: 300,
        enableTransitions: true,
        previewMode: 'full'
    });
    const [selectedCategory, setSelectedCategory] = useState('nature');
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [showImportExport, setShowImportExport] = useState(false);
    const [activeTab, setActiveTab] = useState('themes');

    const { PluginAPI } = require('../../../src/types/plugin');

    useEffect(() => {
        // Initialize theme manager service
        const initThemeManager = async () => {
            try {
                const api = await PluginAPI.getInstance();
                
                // Get theme manager service
                const service = api.services.get('theme-manager');
                if (service) {
                    setThemeManager(service);
                }
                
                // Load initial data
                setThemes(service.getThemes());
                setCurrentTheme(service.getCurrentTheme());
                setWallpapers(service.getWallpapers(selectedCategory));
                setCurrentWallpaper(service.getCurrentWallpaper());
                setSettings(service.getSettings());
                
                // Set up event listeners
                api.events.on('theme-applied', (event) => {
                    setCurrentTheme(event.data.theme);
                });
                
                api.events.on('wallpaper-applied', (event) => {
                    setCurrentWallpaper(event.data.wallpaper);
                });
                
                api.events.on('theme-settings-updated', (event) => {
                    setSettings(event.data.settings);
                });
                
                api.events.on('custom-wallpaper-added', (event) => {
                    // Reload wallpapers for current category
                    setWallpapers(service.getWallpapers(selectedCategory));
                });
                
                api.events.on('theme-imported', (event) => {
                    setThemes(service.getThemes());
                });
                
            } catch (error) {
                console.error('Failed to initialize theme manager:', error);
            }
        };
        
        initThemeManager();
    }, []);

    const handleThemeSelect = async (theme) => {
        if (themeManager) {
            await themeManager.applyTheme(theme.id);
        }
    };

    const handleWallpaperSelect = async (wallpaper) => {
        if (themeManager) {
            await themeManager.applyWallpaper(wallpaper.id);
        }
    };

    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
        if (themeManager) {
            setWallpapers(themeManager.getWallpapers(category));
        }
    };

    const handleSettingsChange = (key, value) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        if (themeManager) {
            themeManager.updateSettings(newSettings);
        }
    };

    const handleAutoChangeToggle = () => {
        const newAutoChange = !settings.autoChange;
        handleSettingsChange('autoChange', newAutoChange);
        
        if (newAutoChange) {
            themeManager.startWallpaperSlideshow();
        } else {
            themeManager.stopWallpaperSlideshow();
        }
    };

    const handleCreateCustomTheme = () => {
        // This would open a custom theme creation dialog
        console.log('Creating custom theme...');
    };

    const handleImportTheme = () => {
        // This would handle theme import functionality
        console.log('Importing theme...');
    };

    const handleExportTheme = (themeId) => {
        if (themeManager) {
            themeManager.exportTheme(themeId);
        }
    };

    const renderColorPicker = () => {
        if (!showColorPicker) return null;
        
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-gray-300 p-4 border-4 border-inset max-w-md w-full mx-4">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold">Custom Color Scheme</h3>
                        <button
                            className="w-6 h-6 bg-red-500 text-white text-xs"
                            onClick={() => setShowColorPicker(false)}
                        >
                            ×
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold mb-1">Primary</label>
                            <input type="color" className="w-full h-8" defaultValue="#C0C0C0" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Secondary</label>
                            <input type="color" className="w-full h-8" defaultValue="#808080" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Accent</label>
                            <input type="color" className="w-full h-8" defaultValue="#000080" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Text</label>
                            <input type="color" className="w-full h-8" defaultValue="#000000" />
                        </div>
                    </div>
                    
                    <div className="flex gap-2 mt-4">
                        <button className="bg-green-600 text-white px-4 py-2 text-sm">
                            Apply Colors
                        </button>
                        <button
                            className="bg-gray-600 text-white px-4 py-2 text-sm"
                            onClick={() => setShowColorPicker(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const renderWallpaperGrid = () => {
        const categoryColors = {
            nature: 'bg-green-100 border-green-400',
            abstract: 'bg-purple-100 border-purple-400',
            space: 'bg-blue-100 border-blue-400',
            custom: 'bg-yellow-100 border-yellow-400'
        };

        return (
            <div className="grid grid-cols-3 gap-4">
                {wallpapers.map((wallpaper) => (
                    <div
                        key={wallpaper.id}
                        className={`relative border-4 cursor-pointer transition-all ${
                            currentWallpaper?.id === wallpaper.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-400 hover:border-gray-600'
                        } ${categoryColors[wallpaper.category] || 'bg-gray-100 border-gray-400'}`}
                        onClick={() => handleWallpaperSelect(wallpaper)}
                    >
                        {/* Wallpaper Preview */}
                        <div className="aspect-video bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
                            <div className="text-center">
                                <div className="text-2xl mb-2">
                                    {wallpaper.category === 'nature' && '🌿'}
                                    {wallpaper.category === 'abstract' && '🎨'}
                                    {wallpaper.category === 'space' && '🌌'}
                                    {wallpaper.category === 'custom' && '📷'}
                                </div>
                                <div className="text-xs text-gray-600">Preview</div>
                            </div>
                        </div>
                        
                        {/* Wallpaper Info */}
                        <div className="p-2">
                            <div className="font-bold text-sm">{wallpaper.name}</div>
                            <div className="text-xs text-gray-600">{wallpaper.description}</div>
                            
                            {/* Color Palette */}
                            {wallpaper.colors && (
                                <div className="flex gap-1 mt-1">
                                    {wallpaper.colors.slice(0, 4).map((color, index) => (
                                        <div
                                            key={index}
                                            className="w-4 h-4 border border-gray-400"
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            )}
                            
                            {/* Tags */}
                            {wallpaper.tags && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {wallpaper.tags.slice(0, 2).map((tag, index) => (
                                        <span key={index} className="text-xs bg-gray-200 px-1">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        {/* Current Selection Indicator */}
                        {currentWallpaper?.id === wallpaper.id && (
                            <div className="absolute top-1 right-1">
                                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs">
                                    ✓
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    const renderThemeGrid = () => {
        return (
            <div className="grid grid-cols-2 gap-4">
                {themes.map((theme) => (
                    <div
                        key={theme.id}
                        className={`border-4 cursor-pointer transition-all ${
                            currentTheme?.id === theme.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-400 hover:border-gray-600'
                        }`}
                        onClick={() => handleThemeSelect(theme)}
                    >
                        {/* Theme Preview */}
                        <div className="aspect-video relative" style={{ 
                            background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})` 
                        }}>
                            <div className="absolute inset-0 p-2 flex flex-col">
                                {/* Mock window */}
                                <div className="flex-1 bg-gray-100 border-2 border-gray-600 mb-1">
                                    <div 
                                        className="px-2 py-1 text-xs"
                                        style={{ 
                                            backgroundColor: theme.colors.titleBar,
                                            color: theme.colors.titleBarText 
                                        }}
                                    >
                                        Sample Window
                                    </div>
                                </div>
                                
                                {/* Mock buttons */}
                                <div className="flex gap-1">
                                    <div className="flex-1 h-3 bg-gray-300 border border-gray-500"></div>
                                    <div className="w-6 h-3 bg-gray-300 border border-gray-500"></div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Theme Info */}
                        <div className="p-2">
                            <div className="font-bold text-sm">{theme.name}</div>
                            <div className="text-xs text-gray-600 mb-2">{theme.description}</div>
                            
                            {/* Color Palette */}
                            <div className="flex gap-1">
                                <div className="w-4 h-4 border border-gray-400" style={{ backgroundColor: theme.colors.primary }} />
                                <div className="w-4 h-4 border border-gray-400" style={{ backgroundColor: theme.colors.secondary }} />
                                <div className="w-4 h-4 border border-gray-400" style={{ backgroundColor: theme.colors.accent }} />
                                <div className="w-4 h-4 border border-gray-400" style={{ backgroundColor: theme.colors.text }} />
                            </div>
                            
                            {/* Built-in Badge */}
                            {theme.builtIn && (
                                <div className="inline-block bg-green-200 text-green-800 text-xs px-2 py-1 mt-1">
                                    Built-in
                                </div>
                            )}
                            
                            {/* Custom Actions */}
                            {!theme.builtIn && (
                                <div className="flex gap-1 mt-2">
                                    <button
                                        className="text-xs bg-blue-500 text-white px-2 py-1"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleExportTheme(theme.id);
                                        }}
                                    >
                                        Export
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        {/* Current Selection Indicator */}
                        {currentTheme?.id === theme.id && (
                            <div className="absolute top-1 right-1">
                                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs">
                                    ✓
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="theme-manager bg-gray-300 p-4 font-mono" style={{ fontFamily: 'MS Sans Serif, sans-serif' }}>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">🎨 Desktop Theme Manager</h2>
                <div className="text-sm">
                    Current: <span className="font-bold">{currentTheme?.name || 'None'}</span>
                </div>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex gap-1 mb-4">
                <button
                    className={`px-3 py-2 text-sm font-bold border-2 ${
                        activeTab === 'themes'
                            ? 'bg-blue-600 text-white border-outset'
                            : 'bg-gray-400 text-white border-inset'
                    }`}
                    onClick={() => setActiveTab('themes')}
                >
                    Themes
                </button>
                <button
                    className={`px-3 py-2 text-sm font-bold border-2 ${
                        activeTab === 'wallpapers'
                            ? 'bg-blue-600 text-white border-outset'
                            : 'bg-gray-400 text-white border-inset'
                    }`}
                    onClick={() => setActiveTab('wallpapers')}
                >
                    Wallpapers
                </button>
                <button
                    className={`px-3 py-2 text-sm font-bold border-2 ${
                        activeTab === 'settings'
                            ? 'bg-blue-600 text-white border-outset'
                            : 'bg-gray-400 text-white border-inset'
                    }`}
                    onClick={() => setActiveTab('settings')}
                >
                    Settings
                </button>
            </div>
            
            {/* Content Area */}
            {activeTab === 'themes' && (
                <div>
                    {/* Theme Actions */}
                    <div className="flex gap-2 mb-4">
                        <button
                            className="bg-green-600 text-white px-3 py-2 text-sm font-bold"
                            onClick={handleCreateCustomTheme}
                        >
                            ➕ Create Custom Theme
                        </button>
                        <button
                            className="bg-purple-600 text-white px-3 py-2 text-sm font-bold"
                            onClick={handleImportTheme}
                        >
                            📥 Import Theme
                        </button>
                        <button
                            className="bg-orange-600 text-white px-3 py-2 text-sm font-bold"
                            onClick={() => setShowColorPicker(true)}
                        >
                            🎨 Custom Colors
                        </button>
                    </div>
                    
                    {/* Themes Grid */}
                    {renderThemeGrid()}
                </div>
            )}
            
            {activeTab === 'wallpapers' && (
                <div>
                    {/* Wallpaper Category Selector */}
                    <div className="flex gap-2 mb-4">
                        {['nature', 'abstract', 'space', 'custom'].map(category => (
                            <button
                                key={category}
                                className={`px-3 py-2 text-sm font-bold ${
                                    selectedCategory === category
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-400 text-white'
                                }`}
                                onClick={() => handleCategoryChange(category)}
                            >
                                {category.charAt(0).toUpperCase() + category.slice(1)}
                            </button>
                        ))}
                    </div>
                    
                    {/* Wallpapers Grid */}
                    {renderWallpaperGrid()}
                </div>
            )}
            
            {activeTab === 'settings' && (
                <div className="space-y-4">
                    {/* Auto Wallpaper Change */}
                    <div className="flex items-center justify-between bg-gray-400 p-3 border-2 border-inset">
                        <div>
                            <div className="font-bold text-sm">Auto Wallpaper Change</div>
                            <div className="text-xs">Automatically change wallpapers every few minutes</div>
                        </div>
                        <button
                            className={`w-12 h-6 border-2 ${
                                settings.autoChange
                                    ? 'bg-green-500 border-outset'
                                    : 'bg-red-500 border-inset'
                            }`}
                            onClick={handleAutoChangeToggle}
                        >
                            <div className={`w-4 h-4 bg-white border-2 ${
                                settings.autoChange ? 'ml-6' : 'ml-0'
                            }`} />
                        </button>
                    </div>
                    
                    {/* Change Interval */}
                    {settings.autoChange && (
                        <div className="bg-gray-400 p-3 border-2 border-inset">
                            <div className="font-bold text-sm mb-2">Change Interval</div>
                            <div className="flex gap-2">
                                {[60, 300, 600, 1800].map(interval => (
                                    <button
                                        key={interval}
                                        className={`px-2 py-1 text-sm ${
                                            settings.changeInterval === interval
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-300'
                                        }`}
                                        onClick={() => handleSettingsChange('changeInterval', interval)}
                                    >
                                        {interval < 60 ? `${interval}s` : `${interval/60}min`}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {/* Preview Mode */}
                    <div className="bg-gray-400 p-3 border-2 border-inset">
                        <div className="font-bold text-sm mb-2">Preview Mode</div>
                        <select
                            className="bg-white px-2 py-1 text-sm"
                            value={settings.previewMode}
                            onChange={(e) => handleSettingsChange('previewMode', e.target.value)}
                        >
                            <option value="full">Full Preview</option>
                            <option value="thumbnail">Thumbnails Only</option>
                            <option value="list">List View</option>
                        </select>
                    </div>
                    
                    {/* Transitions */}
                    <div className="flex items-center justify-between bg-gray-400 p-3 border-2 border-inset">
                        <div>
                            <div className="font-bold text-sm">Enable Transitions</div>
                            <div className="text-xs">Smooth transitions when changing themes</div>
                        </div>
                        <button
                            className={`w-12 h-6 border-2 ${
                                settings.enableTransitions
                                    ? 'bg-green-500 border-outset'
                                    : 'bg-red-500 border-inset'
                            }`}
                            onClick={() => handleSettingsChange('enableTransitions', !settings.enableTransitions)}
                        >
                            <div className={`w-4 h-4 bg-white border-2 ${
                                settings.enableTransitions ? 'ml-6' : 'ml-0'
                            }`} />
                        </button>
                    </div>
                </div>
            )}
            
            {/* Color Picker Modal */}
            {renderColorPicker()}
            
            {/* Footer Info */}
            <div className="mt-6 text-xs text-gray-600 border-t border-gray-500 pt-2">
                <div><strong>Current Wallpaper:</strong> {currentWallpaper?.name || 'None selected'}</div>
                <div><strong>Total Themes:</strong> {themes.length} • <strong>Wallpapers:</strong> {wallpapers.length} in {selectedCategory}</div>
            </div>
        </div>
    );
};

module.exports = ThemeManager;