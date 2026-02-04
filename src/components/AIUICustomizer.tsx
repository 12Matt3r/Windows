import React, { useState, useCallback } from 'react';
import { Palette, Sparkles, Download, RefreshCw, Eye, Save } from 'lucide-react';

interface AIUICustomizerProps {
  appContext?: string;
  currentTheme?: string;
  onThemeApplied?: (theme: CustomTheme) => void;
  onClose?: () => void;
}

interface CustomTheme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    border: string;
  };
  fonts: {
    heading: string;
    body: string;
    mono: string;
  };
  effects: {
    glow: boolean;
    gradient: boolean;
    shadows: boolean;
    animations: boolean;
  };
  timestamp: Date;
}

const AIUICustomizer: React.FC<AIUICustomizerProps> = ({ 
  appContext = 'Windows 97 Ultimate',
  currentTheme = 'windows97',
  onThemeApplied,
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'preview' | 'library'>('generate');
  const [customPrompt, setCustomPrompt] = useState('');
  const [generatedThemes, setGeneratedThemes] = useState<CustomTheme[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<CustomTheme | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const POLLINATIONS_TEXT_API = 'https://text.pollinations.ai';

  const predefinedThemes: CustomTheme[] = [
    {
      id: 'cyberpunk',
      name: 'Cyberpunk Neon',
      description: 'Dark theme with neon accents',
      colors: {
        primary: '#00ffff',
        secondary: '#ff00ff',
        accent: '#ffff00',
        background: '#0a0a0a',
        surface: '#1a1a1a',
        text: '#ffffff',
        border: '#333333'
      },
      fonts: {
        heading: 'Orbitron',
        body: 'Roboto',
        mono: 'Fira Code'
      },
      effects: {
        glow: true,
        gradient: true,
        shadows: true,
        animations: true
      },
      timestamp: new Date()
    },
    {
      id: 'retro-wave',
      name: 'Retro Wave',
      description: '80s synthwave aesthetics',
      colors: {
        primary: '#ff006e',
        secondary: '#8338ec',
        accent: '#3a86ff',
        background: '#240046',
        surface: '#3c096c',
        text: '#ffbe0b',
        border: '#7209b7'
      },
      fonts: {
        heading: 'Monoton',
        body: 'Space Mono',
        mono: 'Courier New'
      },
      effects: {
        glow: true,
        gradient: true,
        shadows: false,
        animations: true
      },
      timestamp: new Date()
    },
    {
      id: 'minimalist',
      name: 'Minimalist Clean',
      description: 'Clean and minimal design',
      colors: {
        primary: '#2563eb',
        secondary: '#64748b',
        accent: '#0ea5e9',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#1e293b',
        border: '#e2e8f0'
      },
      fonts: {
        heading: 'Inter',
        body: 'Inter',
        mono: 'JetBrains Mono'
      },
      effects: {
        glow: false,
        gradient: false,
        shadows: true,
        animations: false
      },
      timestamp: new Date()
    }
  ];

  const generateTheme = useCallback(async () => {
    if (!customPrompt.trim()) return;

    setIsGenerating(true);
    try {
      const prompt = `Generate a UI theme description for ${appContext}. Style: ${customPrompt}. Include colors (primary, secondary, accent, background, surface, text, border), typography, and visual effects. Keep it concise and specific.`;
      
      const response = await fetch(POLLINATIONS_TEXT_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt })
      });

      const description = await response.text();
      
      // Parse the description to create a theme (simplified parsing)
      const colors: CustomTheme['colors'] = {
        primary: '#3b82f6',
        secondary: '#64748b', 
        accent: '#06b6d4',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#1e293b',
        border: '#e2e8f0'
      };

      // Extract colors from description if possible
      const colorMatches = description.match(/#(?:[0-9a-fA-F]{3}){1,2}/g);
      if (colorMatches && colorMatches.length >= 3) {
        colors.primary = colorMatches[0];
        colors.secondary = colorMatches[1] || colors.secondary;
        colors.accent = colorMatches[2] || colors.accent;
      }

      const newTheme: CustomTheme = {
        id: Date.now().toString(),
        name: customPrompt,
        description: description.trim(),
        colors,
        fonts: {
          heading: 'Inter',
          body: 'Inter',
          mono: 'JetBrains Mono'
        },
        effects: {
          glow: description.toLowerCase().includes('glow'),
          gradient: description.toLowerCase().includes('gradient'),
          shadows: !description.toLowerCase().includes('flat'),
          animations: description.toLowerCase().includes('animate')
        },
        timestamp: new Date()
      };

      setGeneratedThemes(prev => [newTheme, ...prev]);
      setSelectedTheme(newTheme);
      setCustomPrompt('');

    } catch (error) {
      console.error('Failed to generate theme:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [customPrompt, appContext]);

  const applyTheme = useCallback((theme: CustomTheme) => {
    // Apply CSS custom properties to document
    const root = document.documentElement;
    
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    root.style.setProperty('--font-heading', theme.fonts.heading);
    root.style.setProperty('--font-body', theme.fonts.body);
    root.style.setProperty('--font-mono', theme.fonts.mono);

    // Apply effects
    root.classList.toggle('theme-glow', theme.effects.glow);
    root.classList.toggle('theme-gradient', theme.effects.gradient);
    root.classList.toggle('theme-shadows', theme.effects.shadows);
    root.classList.toggle('theme-animations', theme.effects.animations);

    onThemeApplied?.(theme);
  }, [onThemeApplied]);

  const exportTheme = useCallback((theme: CustomTheme) => {
    const themeCSS = `
/* AI Generated Theme: ${theme.name} */
:root {
  --color-primary: ${theme.colors.primary};
  --color-secondary: ${theme.colors.secondary};
  --color-accent: ${theme.colors.accent};
  --color-background: ${theme.colors.background};
  --color-surface: ${theme.colors.surface};
  --color-text: ${theme.colors.text};
  --color-border: ${theme.colors.border};
  --font-heading: ${theme.fonts.heading};
  --font-body: ${theme.fonts.body};
  --font-mono: ${theme.fonts.mono};
}

${theme.effects.glow ? `
.glow-effect { box-shadow: 0 0 20px var(--color-primary); }
` : ''}

${theme.effects.gradient ? `
.gradient-bg { background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }
` : ''}
`;

    const blob = new Blob([themeCSS], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${theme.name.replace(/\s+/g, '_')}_theme.css`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const ColorPreview = ({ color, label }: { color: string; label: string }) => (
    <div className="flex items-center gap-2">
      <div 
        className="w-6 h-6 border border-gray-300 rounded"
        style={{ backgroundColor: color }}
      />
      <span className="text-xs">{label}</span>
      <span className="text-xs text-gray-500">{color}</span>
    </div>
  );

  return (
    <div className="w-full h-full bg-gray-100 border-2 border-gray-400 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-purple-600 text-white p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5" />
          <h2 className="font-bold text-sm">AI UI Customizer</h2>
          <span className="text-xs opacity-75">({appContext})</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="bg-blue-500 hover:bg-blue-600 px-2 py-1 text-xs rounded"
          >
            <Eye className="w-3 h-3 inline mr-1" />
            {previewMode ? 'Exit' : 'Preview'}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="bg-red-500 hover:bg-red-600 px-2 py-1 text-xs rounded"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex bg-gray-200 border-b border-gray-400">
        {[
          { id: 'generate', label: 'Generate Theme', icon: Sparkles },
          { id: 'preview', label: 'Preview', icon: Eye },
          { id: 'library', label: 'Theme Library', icon: Palette }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center gap-1 px-3 py-2 text-xs border-r border-gray-400 ${
              activeTab === id ? 'bg-white border-b-2 border-purple-500' : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'generate' && (
          <div className="h-full p-4">
            <div className="max-w-md mx-auto">
              <h3 className="font-bold text-lg mb-4">Generate AI Theme</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Describe your desired theme:
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g., dark cyberpunk with neon blue accents, retro 80s synthwave, minimalist clean design..."
                  className="w-full h-24 p-3 border border-gray-400 text-sm resize-none"
                />
              </div>

              <button
                onClick={generateTheme}
                disabled={isGenerating || !customPrompt.trim()}
                className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-3 px-4 text-sm font-bold"
              >
                {isGenerating ? (
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Generating Theme...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Generate AI Theme
                  </div>
                )}
              </button>

              {generatedThemes.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-medium text-sm mb-3">Generated Themes</h4>
                  <div className="space-y-3">
                    {generatedThemes.map((theme) => (
                      <div key={theme.id} className="border border-gray-300 p-3 bg-white">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">{theme.name}</h5>
                          <div className="flex gap-1">
                            <button
                              onClick={() => applyTheme(theme)}
                              className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 text-xs"
                            >
                              Apply
                            </button>
                            <button
                              onClick={() => exportTheme(theme)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs"
                            >
                              <Download className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">{theme.description}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <ColorPreview color={theme.colors.primary} label="Primary" />
                          <ColorPreview color={theme.colors.secondary} label="Secondary" />
                          <ColorPreview color={theme.colors.accent} label="Accent" />
                          <ColorPreview color={theme.colors.background} label="Background" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'preview' && (
          <div className="h-full p-4 overflow-y-auto">
            {selectedTheme ? (
              <div className="max-w-2xl mx-auto">
                <div className="mb-4 text-center">
                  <h3 className="text-xl font-bold mb-2" style={{ 
                    color: selectedTheme.colors.text,
                    fontFamily: selectedTheme.fonts.heading 
                  }}>
                    Theme Preview
                  </h3>
                  <p className="text-sm" style={{ color: selectedTheme.colors.secondary }}>
                    {selectedTheme.name}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Buttons Preview */}
                  <div className="grid grid-cols-3 gap-2">
                    <button 
                      className="py-2 px-4 text-sm font-bold text-white"
                      style={{ 
                        backgroundColor: selectedTheme.colors.primary,
                        fontFamily: selectedTheme.fonts.body 
                      }}
                    >
                      Primary Button
                    </button>
                    <button 
                      className="py-2 px-4 text-sm font-bold text-white"
                      style={{ 
                        backgroundColor: selectedTheme.colors.secondary,
                        fontFamily: selectedTheme.fonts.body 
                      }}
                    >
                      Secondary Button
                    </button>
                    <button 
                      className="py-2 px-4 text-sm font-bold text-white"
                      style={{ 
                        backgroundColor: selectedTheme.colors.accent,
                        fontFamily: selectedTheme.fonts.body 
                      }}
                    >
                      Accent Button
                    </button>
                  </div>

                  {/* Card Preview */}
                  <div 
                    className="p-4 border"
                    style={{
                      backgroundColor: selectedTheme.colors.surface,
                      borderColor: selectedTheme.colors.border,
                      color: selectedTheme.colors.text,
                      fontFamily: selectedTheme.fonts.body
                    }}
                  >
                    <h4 className="font-bold mb-2" style={{ fontFamily: selectedTheme.fonts.heading }}>
                      Sample Card
                    </h4>
                    <p className="text-sm mb-3">
                      This is how text and content will appear with your custom theme.
                    </p>
                    <div className="flex gap-2">
                      <span 
                        className="px-2 py-1 text-xs"
                        style={{ 
                          backgroundColor: selectedTheme.colors.primary,
                          color: 'white'
                        }}
                      >
                        Tag
                      </span>
                      <span 
                        className="px-2 py-1 text-xs"
                        style={{ 
                          backgroundColor: selectedTheme.colors.accent,
                          color: 'white'
                        }}
                      >
                        Another Tag
                      </span>
                    </div>
                  </div>

                  {/* Input Preview */}
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: selectedTheme.colors.text }}>
                      Sample Input
                    </label>
                    <input 
                      type="text"
                      placeholder="Type here..."
                      className="w-full p-2 border text-sm"
                      style={{
                        backgroundColor: selectedTheme.colors.surface,
                        borderColor: selectedTheme.colors.border,
                        color: selectedTheme.colors.text,
                        fontFamily: selectedTheme.fonts.body
                      }}
                    />
                  </div>
                </div>

                <div className="mt-6 text-center">
                  <button
                    onClick={() => applyTheme(selectedTheme)}
                    className="bg-green-500 hover:bg-green-600 text-white py-2 px-6 text-sm font-bold"
                  >
                    Apply This Theme
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 mt-8">
                <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No theme selected for preview.</p>
                <p className="text-xs mt-1">Generate a theme or select one from the library to preview it.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'library' && (
          <div className="h-full p-4 overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">Theme Library</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {predefinedThemes.map((theme) => (
                <div 
                  key={theme.id} 
                  className="border border-gray-300 p-4 bg-white cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedTheme(theme)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{theme.name}</h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        applyTheme(theme);
                      }}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs"
                    >
                      Apply
                    </button>
                  </div>
                  
                  <p className="text-xs text-gray-600 mb-3">{theme.description}</p>
                  
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    <ColorPreview color={theme.colors.primary} label="" />
                    <ColorPreview color={theme.colors.secondary} label="" />
                    <ColorPreview color={theme.colors.accent} label="" />
                    <ColorPreview color={theme.colors.background} label="" />
                  </div>
                  
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        exportTheme(theme);
                      }}
                      className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 text-xs"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

              {generatedThemes.map((theme) => (
                <div 
                  key={theme.id} 
                  className="border border-gray-300 p-4 bg-white cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedTheme(theme)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{theme.name} (AI)</h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        applyTheme(theme);
                      }}
                      className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 text-xs"
                    >
                      Apply
                    </button>
                  </div>
                  
                  <p className="text-xs text-gray-600 mb-3">{theme.description}</p>
                  
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    <ColorPreview color={theme.colors.primary} label="" />
                    <ColorPreview color={theme.colors.secondary} label="" />
                    <ColorPreview color={theme.colors.accent} label="" />
                    <ColorPreview color={theme.colors.background} label="" />
                  </div>
                  
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        exportTheme(theme);
                      }}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIUICustomizer;