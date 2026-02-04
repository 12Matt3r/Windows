import React, { useState, useEffect, useCallback } from 'react';
import { Image, Music, MessageSquare, Sparkles, Settings, Download, Copy, Wand2 } from 'lucide-react';

interface PollinationsAIProps {
  onClose: () => void;
  appContext?: string;
}

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: Date;
  downloaded?: boolean;
}

interface GeneratedText {
  id: string;
  content: string;
  prompt: string;
  timestamp: Date;
}

interface GeneratedAudio {
  id: string;
  url: string;
  text: string;
  voice?: string;
  timestamp: Date;
}

const PollinationsAI: React.FC<PollinationsAIProps> = ({ onClose, appContext }) => {
  const [activeTab, setActiveTab] = useState<'image' | 'text' | 'audio' | 'creative'>('image');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [generatedTexts, setGeneratedTexts] = useState<GeneratedText[]>([]);
  const [generatedAudios, setGeneratedAudios] = useState<GeneratedAudio[]>([]);
  
  // Image Generation State
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageSize, setImageSize] = useState<'1024' | '768' | '512'>('1024');
  const [imageStyle, setImageStyle] = useState('realistic');
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  
  // Text Generation State
  const [textPrompt, setTextPrompt] = useState('');
  const [textType, setTextType] = useState<'creative' | 'technical' | 'casual' | 'academic'>('creative');
  const [textLength, setTextLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [generatedText, setGeneratedText] = useState('');
  
  // Audio Generation State
  const [audioText, setAudioText] = useState('');
  const [audioVoice, setAudioVoice] = useState('default');
  const [audioSpeed, setAudioSpeed] = useState(1);
  
  // Creative Tools State
  const [creativeMode, setCreativeMode] = useState<'game-asset' | 'concept-art' | 'ui-design' | 'story' | 'music-lyrics'>('game-asset');
  const [gameContext, setGameContext] = useState<string>('');

  // Pollinations API endpoints
  const POLLINATIONS_API = {
    image: 'https://image.pollinations.ai/prompt',
    text: 'https://text.pollinations.ai',
    audio: 'https://audio.pollinations.ai'
  };

  // Enhanced image prompt construction
  const constructImagePrompt = useCallback((basePrompt: string, style: string, size: string) => {
    const styleMap: Record<string, string> = {
      realistic: 'high quality, detailed, photorealistic',
      cartoon: 'cartoon style, animated, colorful',
      pixel: 'pixel art, retro, 8-bit',
      cyberpunk: 'cyberpunk, neon, futuristic',
      fantasy: 'fantasy, magical, detailed',
      minimalist: 'minimalist, clean, simple',
      vintage: 'vintage, retro, aged'
    };

    const enhanced = `${basePrompt}, ${styleMap[style] || 'high quality'}, ${size} resolution`;
    return encodeURIComponent(enhanced);
  }, []);

  // Generate image using Pollinations API
  const generateImage = useCallback(async () => {
    if (!imagePrompt.trim()) return;

    setIsGenerating(true);
    try {
      const enhancedPrompt = constructImagePrompt(imagePrompt, imageStyle, imageSize);
      const imageUrl = `${POLLINATIONS_API.image}/${enhancedPrompt}?width=${imageSize}&height=${imageSize}&seed=${Math.random()}&enhance=true`;
      
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: imageUrl,
        prompt: imagePrompt,
        timestamp: new Date(),
        downloaded: false
      };

      setGeneratedImages(prev => [newImage, ...prev]);
      setImagePrompt('');
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [imagePrompt, imageStyle, imageSize, constructImagePrompt]);

  // Generate text using Pollinations API
  const generateText = useCallback(async () => {
    if (!textPrompt.trim()) return;

    setIsGenerating(true);
    try {
      const enhancedPrompt = textType === 'creative' 
        ? `Write a creative ${textLength} piece about: ${textPrompt}. Make it engaging and well-structured.`
        : textType === 'technical'
        ? `Provide a technical explanation about: ${textPrompt}. Be precise and informative.`
        : textType === 'casual'
        ? `Write a casual, friendly ${textLength} response about: ${textPrompt}.`
        : `Write an academic, well-researched ${textLength} piece about: ${textPrompt}.`;

      const response = await fetch(POLLINATIONS_API.text, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: enhancedPrompt })
      });

      const text = await response.text();
      const newText: GeneratedText = {
        id: Date.now().toString(),
        content: text,
        prompt: textPrompt,
        timestamp: new Date()
      };

      setGeneratedTexts(prev => [newText, ...prev]);
      setTextPrompt('');
      setGeneratedText(text);
    } catch (error) {
      console.error('Failed to generate text:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [textPrompt, textType, textLength]);

  // Generate audio using Pollinations API
  const generateAudio = useCallback(async () => {
    if (!audioText.trim()) return;

    setIsGenerating(true);
    try {
      const audioUrl = `${POLLINATIONS_API.audio}?text=${encodeURIComponent(audioText)}&voice=${audioVoice}&speed=${audioSpeed}`;
      
      const newAudio: GeneratedAudio = {
        id: Date.now().toString(),
        url: audioUrl,
        text: audioText,
        voice: audioVoice,
        timestamp: new Date()
      };

      setGeneratedAudios(prev => [newAudio, ...prev]);
      setAudioText('');
    } catch (error) {
      console.error('Failed to generate audio:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [audioText, audioVoice, audioSpeed]);

  // Creative AI tools for games and apps
  const generateGameAsset = useCallback(async (context: string, type: string) => {
    setIsGenerating(true);
    try {
      const assetPrompts = {
        character: `Create a pixel art character sprite for ${context}, ${type}, 32x32 pixels, transparent background, game asset`,
        environment: `Design a game environment background for ${context}, ${type}, pixel art style, game asset`,
        ui_element: `Create a user interface element for ${context}, ${type}, pixel art, retro gaming style`,
        item: `Design a collectible item for ${context}, ${type}, pixel art, 16x16 pixels`,
        enemy: `Create an enemy sprite for ${context}, ${type}, pixel art, 24x24 pixels, game character`
      };

      const prompt = assetPrompts[type as keyof typeof assetPrompts] || `Create a ${type} for ${context}`;
      const enhancedPrompt = constructImagePrompt(prompt, 'pixel', '512');
      const imageUrl = `${POLLINATIONS_API.image}/${enhancedPrompt}?width=512&height=512&seed=${Math.random()}`;

      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: imageUrl,
        prompt: `${type} asset for ${context}`,
        timestamp: new Date(),
        downloaded: false
      };

      setGeneratedImages(prev => [newImage, ...prev]);
    } catch (error) {
      console.error('Failed to generate game asset:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [constructImagePrompt]);

  // Copy to clipboard helper
  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could add a toast notification here
    });
  }, []);

  // Download image helper
  const downloadImage = useCallback(async (image: GeneratedImage) => {
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pollinations-${image.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setGeneratedImages(prev => prev.map(img => 
        img.id === image.id ? { ...img, downloaded: true } : img
      ));
    } catch (error) {
      console.error('Failed to download image:', error);
    }
  }, []);

  // Load saved history from localStorage
  useEffect(() => {
    const savedImages = localStorage.getItem('pollinations-images');
    const savedTexts = localStorage.getItem('pollinations-texts');
    const savedAudios = localStorage.getItem('pollinations-audios');

    if (savedImages) setGeneratedImages(JSON.parse(savedImages));
    if (savedTexts) setGeneratedTexts(JSON.parse(savedTexts));
    if (savedAudios) setGeneratedAudios(JSON.parse(savedAudios));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('pollinations-images', JSON.stringify(generatedImages));
    localStorage.setItem('pollinations-texts', JSON.stringify(generatedTexts));
    localStorage.setItem('pollinations-audios', JSON.stringify(generatedAudios));
  }, [generatedImages, generatedTexts, generatedAudios]);

  return (
    <div className="w-full h-full bg-gray-100 border-2 border-gray-400 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-blue-600 text-white p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <h2 className="font-bold text-sm">Pollinations AI Studio</h2>
        </div>
        <button
          onClick={onClose}
          className="bg-red-500 hover:bg-red-600 px-2 py-1 text-xs rounded"
        >
          ✕
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex bg-gray-200 border-b border-gray-400">
        {[
          { id: 'image', label: 'Image Gen', icon: Image },
          { id: 'text', label: 'Text Gen', icon: MessageSquare },
          { id: 'audio', label: 'Audio Gen', icon: Music },
          { id: 'creative', label: 'Creative Tools', icon: Wand2 }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center gap-1 px-3 py-2 text-xs border-r border-gray-400 ${
              activeTab === id ? 'bg-white border-b-2 border-blue-500' : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex h-full">
        {/* Left Panel - Input */}
        <div className="w-1/2 p-3 border-r border-gray-300">
          {activeTab === 'image' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm">AI Image Generator</h3>
              
              <div>
                <label className="block text-xs font-medium mb-1">Describe your image:</label>
                <textarea
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="A futuristic cityscape at sunset with flying cars..."
                  className="w-full h-20 p-2 border border-gray-400 text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Style:</label>
                  <select
                    value={imageStyle}
                    onChange={(e) => setImageStyle(e.target.value)}
                    className="w-full p-1 border border-gray-400 text-xs"
                  >
                    <option value="realistic">Realistic</option>
                    <option value="cartoon">Cartoon</option>
                    <option value="pixel">Pixel Art</option>
                    <option value="cyberpunk">Cyberpunk</option>
                    <option value="fantasy">Fantasy</option>
                    <option value="minimalist">Minimalist</option>
                    <option value="vintage">Vintage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Size:</label>
                  <select
                    value={imageSize}
                    onChange={(e) => setImageSize(e.target.value as any)}
                    className="w-full p-1 border border-gray-400 text-xs"
                  >
                    <option value="512">512×512</option>
                    <option value="768">768×768</option>
                    <option value="1024">1024×1024</option>
                  </select>
                </div>
              </div>

              <button
                onClick={generateImage}
                disabled={isGenerating || !imagePrompt.trim()}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white py-2 px-4 text-sm font-bold"
              >
                {isGenerating ? 'Generating...' : 'Generate Image'}
              </button>
            </div>
          )}

          {activeTab === 'text' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm">AI Text Generator</h3>
              
              <div>
                <label className="block text-xs font-medium mb-1">What would you like me to write about?</label>
                <textarea
                  value={textPrompt}
                  onChange={(e) => setTextPrompt(e.target.value)}
                  placeholder="Write a short story about a robot learning to paint..."
                  className="w-full h-20 p-2 border border-gray-400 text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Type:</label>
                  <select
                    value={textType}
                    onChange={(e) => setTextType(e.target.value as any)}
                    className="w-full p-1 border border-gray-400 text-xs"
                  >
                    <option value="creative">Creative</option>
                    <option value="technical">Technical</option>
                    <option value="casual">Casual</option>
                    <option value="academic">Academic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Length:</label>
                  <select
                    value={textLength}
                    onChange={(e) => setTextLength(e.target.value as any)}
                    className="w-full p-1 border border-gray-400 text-xs"
                  >
                    <option value="short">Short</option>
                    <option value="medium">Medium</option>
                    <option value="long">Long</option>
                  </select>
                </div>
              </div>

              <button
                onClick={generateText}
                disabled={isGenerating || !textPrompt.trim()}
                className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white py-2 px-4 text-sm font-bold"
              >
                {isGenerating ? 'Generating...' : 'Generate Text'}
              </button>

              {generatedText && (
                <div className="mt-3">
                  <label className="block text-xs font-medium mb-1">Generated Text:</label>
                  <div className="bg-white p-2 border border-gray-400 text-xs max-h-32 overflow-y-auto">
                    {generatedText}
                  </div>
                  <button
                    onClick={() => copyToClipboard(generatedText)}
                    className="mt-1 bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 text-xs"
                  >
                    <Copy className="w-3 h-3 inline mr-1" />
                    Copy
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm">AI Audio Generator</h3>
              
              <div>
                <label className="block text-xs font-medium mb-1">Text to Speech:</label>
                <textarea
                  value={audioText}
                  onChange={(e) => setAudioText(e.target.value)}
                  placeholder="Hello! Welcome to our virtual world. How can I help you today?"
                  className="w-full h-20 p-2 border border-gray-400 text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Voice:</label>
                  <select
                    value={audioVoice}
                    onChange={(e) => setAudioVoice(e.target.value)}
                    className="w-full p-1 border border-gray-400 text-xs"
                  >
                    <option value="default">Default</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="narrator">Narrator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Speed:</label>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={audioSpeed}
                    onChange={(e) => setAudioSpeed(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-xs text-center">{audioSpeed}x</div>
                </div>
              </div>

              <button
                onClick={generateAudio}
                disabled={isGenerating || !audioText.trim()}
                className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 text-sm font-bold"
              >
                {isGenerating ? 'Generating...' : 'Generate Audio'}
              </button>
            </div>
          )}

          {activeTab === 'creative' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm">Creative AI Tools</h3>
              
              <div>
                <label className="block text-xs font-medium mb-1">Game/App Context:</label>
                <input
                  type="text"
                  value={gameContext}
                  onChange={(e) => setGameContext(e.target.value)}
                  placeholder="e.g., platformer game, RPG, chat app"
                  className="w-full p-2 border border-gray-400 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Asset Type:</label>
                <select
                  value={creativeMode}
                  onChange={(e) => setCreativeMode(e.target.value as any)}
                  className="w-full p-2 border border-gray-400 text-sm"
                >
                  <option value="game-asset">Game Asset</option>
                  <option value="concept-art">Concept Art</option>
                  <option value="ui-design">UI Design</option>
                  <option value="story">Story Elements</option>
                  <option value="music-lyrics">Music & Lyrics</option>
                </select>
              </div>

              {creativeMode === 'game-asset' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => generateGameAsset(gameContext, 'character')}
                    className="bg-orange-500 hover:bg-orange-600 text-white py-2 px-3 text-xs font-bold"
                  >
                    Character
                  </button>
                  <button
                    onClick={() => generateGameAsset(gameContext, 'environment')}
                    className="bg-green-500 hover:bg-green-600 text-white py-2 px-3 text-xs font-bold"
                  >
                    Environment
                  </button>
                  <button
                    onClick={() => generateGameAsset(gameContext, 'item')}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-3 text-xs font-bold"
                  >
                    Item
                  </button>
                  <button
                    onClick={() => generateGameAsset(gameContext, 'enemy')}
                    className="bg-red-500 hover:bg-red-600 text-white py-2 px-3 text-xs font-bold"
                  >
                    Enemy
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel - Results */}
        <div className="w-1/2 p-3 overflow-y-auto">
          <h3 className="font-bold text-sm mb-2">Generated Content</h3>
          
          {/* Images */}
          {activeTab === 'image' && (
            <div className="space-y-2">
              {generatedImages.map((image) => (
                <div key={image.id} className="border border-gray-300 p-2 bg-white">
                  <img 
                    src={image.url} 
                    alt={image.prompt}
                    className="w-full h-32 object-cover mb-2"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNHB4IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+R2VuZXJhdGluZy4uLjwvdGV4dD48L3N2Zz4=';
                    }}
                  />
                  <p className="text-xs mb-1">{image.prompt}</p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => downloadImage(image)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs"
                    >
                      <Download className="w-3 h-3 inline mr-1" />
                      Download
                    </button>
                    <button
                      onClick={() => copyToClipboard(image.url)}
                      className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 text-xs"
                    >
                      <Copy className="w-3 h-3 inline mr-1" />
                      Copy URL
                    </button>
                  </div>
                </div>
              ))}
              {generatedImages.length === 0 && (
                <p className="text-xs text-gray-500 italic">No images generated yet. Create your first AI image!</p>
              )}
            </div>
          )}

          {/* Generated Texts */}
          {activeTab === 'text' && (
            <div className="space-y-2">
              {generatedTexts.map((text) => (
                <div key={text.id} className="border border-gray-300 p-2 bg-white">
                  <div className="text-xs mb-2 max-h-24 overflow-y-auto">
                    {text.content}
                  </div>
                  <p className="text-xs text-gray-600 mb-1">{text.prompt}</p>
                  <button
                    onClick={() => copyToClipboard(text.content)}
                    className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 text-xs"
                  >
                    <Copy className="w-3 h-3 inline mr-1" />
                    Copy Text
                  </button>
                </div>
              ))}
              {generatedTexts.length === 0 && (
                <p className="text-xs text-gray-500 italic">No text generated yet. Try generating some content!</p>
              )}
            </div>
          )}

          {/* Generated Audio */}
          {activeTab === 'audio' && (
            <div className="space-y-2">
              {generatedAudios.map((audio) => (
                <div key={audio.id} className="border border-gray-300 p-2 bg-white">
                  <audio controls className="w-full mb-2">
                    <source src={audio.url} type="audio/mpeg" />
                    Your browser does not support the audio element.
                  </audio>
                  <p className="text-xs mb-1">{audio.text}</p>
                  <p className="text-xs text-gray-600">{audio.voice} voice at {audioSpeed}x speed</p>
                </div>
              ))}
              {generatedAudios.length === 0 && (
                <p className="text-xs text-gray-500 italic">No audio generated yet. Create your first AI audio!</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PollinationsAI;