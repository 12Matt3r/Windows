import React, { useState, useCallback } from 'react';
import { Image, Download, Copy, Zap, Target, Swords, Shield, Heart, Star } from 'lucide-react';

interface AIGameAssetGeneratorProps {
  gameContext?: string;
  onAssetGenerated?: (asset: GeneratedAsset) => void;
  onClose?: () => void;
}

interface GeneratedAsset {
  id: string;
  type: string;
  prompt: string;
  url: string;
  timestamp: Date;
  downloaded?: boolean;
}

const AIGameAssetGenerator: React.FC<AIGameAssetGeneratorProps> = ({ 
  gameContext = 'generic game', 
  onAssetGenerated, 
  onClose 
}) => {
  const [activeAssetType, setActiveAssetType] = useState<string>('character');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAssets, setGeneratedAssets] = useState<GeneratedAsset[]>([]);

  const POLLINATIONS_API = 'https://image.pollinations.ai/prompt';

  const assetTypes = [
    { id: 'character', name: 'Characters', icon: Star, prompt: 'game character sprite' },
    { id: 'enemy', name: 'Enemies', icon: Target, prompt: 'game enemy sprite' },
    { id: 'npc', name: 'NPCs', icon: Heart, prompt: 'NPC character sprite' },
    { id: 'weapon', name: 'Weapons', icon: Swords, prompt: 'game weapon icon' },
    { id: 'item', name: 'Items', icon: Shield, prompt: 'collectible game item' },
    { id: 'environment', name: 'Environment', icon: Image, prompt: 'game environment background' },
    { id: 'ui_element', name: 'UI Elements', icon: Zap, prompt: 'game UI element' }
  ];

  const generateAsset = useCallback(async (type: string, customPromptText?: string) => {
    const assetType = assetTypes.find(t => t.id === type);
    if (!assetType) return;

    setIsGenerating(true);
    try {
      const basePrompt = customPromptText || `${gameContext}, ${assetType.prompt}`;
      const styleModifiers = 'pixel art style, 32x32 pixels, transparent background, game asset, retro gaming';
      const enhancedPrompt = encodeURIComponent(`${basePrompt}, ${styleModifiers}`);
      
      const imageUrl = `${POLLINATIONS_API}/${enhancedPrompt}?width=512&height=512&seed=${Math.random()}&enhance=true`;

      const newAsset: GeneratedAsset = {
        id: Date.now().toString(),
        type: type,
        prompt: basePrompt,
        url: imageUrl,
        timestamp: new Date()
      };

      setGeneratedAssets(prev => [newAsset, ...prev]);
      onAssetGenerated?.(newAsset);

    } catch (error) {
      console.error('Failed to generate asset:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [gameContext, onAssetGenerated]);

  const downloadAsset = useCallback(async (asset: GeneratedAsset) => {
    try {
      const response = await fetch(asset.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${asset.type}-${asset.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setGeneratedAssets(prev => prev.map(a => 
        a.id === asset.id ? { ...a, downloaded: true } : a
      ));
    } catch (error) {
      console.error('Failed to download asset:', error);
    }
  }, []);

  const copyPrompt = useCallback((prompt: string) => {
    navigator.clipboard.writeText(prompt);
  }, []);

  return (
    <div className="w-full h-full bg-gray-100 border-2 border-gray-400 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-green-600 text-white p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image className="w-5 h-5" />
          <h2 className="font-bold text-sm">AI Game Asset Generator</h2>
          <span className="text-xs opacity-75">({gameContext})</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="bg-red-500 hover:bg-red-600 px-2 py-1 text-xs rounded"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex h-full">
        {/* Left Panel - Asset Types */}
        <div className="w-1/3 p-3 border-r border-gray-300 bg-gray-50">
          <h3 className="font-bold text-sm mb-3">Asset Types</h3>
          <div className="space-y-2">
            {assetTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setActiveAssetType(type.id)}
                  className={`w-full flex items-center gap-2 p-2 text-left text-sm border ${
                    activeAssetType === type.id 
                      ? 'bg-blue-100 border-blue-500' 
                      : 'bg-white border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {type.name}
                </button>
              );
            })}
          </div>

          <div className="mt-4 p-3 bg-white border border-gray-300">
            <h4 className="font-medium text-xs mb-2">Custom Prompt</h4>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder={`Custom description for ${gameContext}...`}
              className="w-full h-20 p-2 border border-gray-400 text-xs resize-none"
            />
          </div>

          <button
            onClick={() => generateAsset(activeAssetType, customPrompt || undefined)}
            disabled={isGenerating}
            className="w-full mt-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white py-2 px-4 text-sm font-bold"
          >
            {isGenerating ? 'Generating...' : `Generate ${assetTypes.find(t => t.id === activeAssetType)?.name}`}
          </button>
        </div>

        {/* Right Panel - Generated Assets */}
        <div className="flex-1 p-3 overflow-y-auto">
          <h3 className="font-bold text-sm mb-3">Generated Assets</h3>
          
          <div className="grid grid-cols-2 gap-3">
            {generatedAssets.map((asset) => (
              <div key={asset.id} className="border border-gray-300 bg-white p-2">
                <img 
                  src={asset.url} 
                  alt={asset.prompt}
                  className="w-full h-24 object-cover mb-2 border"
                  onError={(e) => {
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNHB4IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+R2VuZXJhdGluZy4uLjwvdGV4dD48L3N2Zz4=';
                  }}
                />
                <p className="text-xs mb-2 line-clamp-2">{asset.prompt}</p>
                <div className="flex gap-1">
                  <button
                    onClick={() => downloadAsset(asset)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs flex-1"
                  >
                    <Download className="w-3 h-3 inline mr-1" />
                    Download
                  </button>
                  <button
                    onClick={() => copyPrompt(asset.prompt)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 text-xs"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {generatedAssets.length === 0 && (
            <div className="text-center text-gray-500 text-sm mt-8">
              <Image className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No assets generated yet.</p>
              <p className="text-xs mt-1">Select an asset type and click Generate to create your first AI asset!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export { AIGameAssetGenerator };
export default AIGameAssetGenerator;