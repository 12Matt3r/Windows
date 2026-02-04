import React, { useState, useCallback, useEffect } from 'react';
import { BookOpen, Wand2, RefreshCw, Copy, Download, MessageSquare } from 'lucide-react';

interface AITextAdventureEnhancerProps {
  gameContext?: string;
  currentScene?: string;
  playerAction?: string;
  onStoryUpdate?: (newContent: string) => void;
  onClose?: () => void;
}

interface GeneratedContent {
  id: string;
  type: 'scene' | 'dialogue' | 'description' | 'choice';
  content: string;
  prompt: string;
  timestamp: Date;
}

const AITextAdventureEnhancer: React.FC<AITextAdventureEnhancerProps> = ({ 
  gameContext = 'text adventure',
  currentScene = 'Starting location',
  playerAction,
  onStoryUpdate,
  onClose 
}) => {
  const [activeContentType, setActiveContentType] = useState<'scene' | 'dialogue' | 'description' | 'choice'>('scene');
  const [customPrompt, setCustomPrompt] = useState('');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [storyHistory, setStoryHistory] = useState<GeneratedContent[]>([]);

  const POLLINATIONS_TEXT_API = 'https://text.pollinations.ai';

  const contentTypes = [
    { 
      id: 'scene', 
      name: 'Scene Description', 
      icon: BookOpen,
      prompt: 'detailed scene description for text adventure game'
    },
    { 
      id: 'dialogue', 
      name: 'Character Dialogue', 
      icon: MessageSquare,
      prompt: 'character dialogue for text adventure'
    },
    { 
      id: 'description', 
      name: 'Environmental Details', 
      icon: BookOpen,
      prompt: 'environmental description and atmosphere'
    },
    { 
      id: 'choice', 
      name: 'Story Choices', 
      icon: Wand2,
      prompt: 'interesting story choices and consequences'
    }
  ];

  const generateContent = useCallback(async (type: string, customPromptText?: string) => {
    const contentType = contentTypes.find(t => t.id === type);
    if (!contentType) return;

    setIsGenerating(true);
    try {
      const basePrompt = customPromptText || `${contentType.prompt} in ${gameContext}`;
      const contextInfo = `Current scene: ${currentScene}${playerAction ? ` | Player action: ${playerAction}` : ''}`;
      
      const fullPrompt = `${basePrompt}. Context: ${contextInfo}. Make it engaging, atmospheric, and suitable for a ${gameContext} text adventure. Keep it under 200 words.`;

      const response = await fetch(POLLINATIONS_TEXT_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: fullPrompt })
      });

      const content = await response.text();
      
      const newContent: GeneratedContent = {
        id: Date.now().toString(),
        type: type as any,
        content: content.trim(),
        prompt: basePrompt,
        timestamp: new Date()
      };

      setGeneratedContent(prev => [newContent, ...prev]);
      setStoryHistory(prev => [newContent, ...prev]);
      
      // Notify parent component
      onStoryUpdate?.(content);

    } catch (error) {
      console.error('Failed to generate content:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [gameContext, currentScene, playerAction, onStoryUpdate]);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  const downloadStory = useCallback(() => {
    const storyText = storyHistory
      .map(content => `[${content.type.toUpperCase()}] ${content.content}`)
      .join('\n\n---\n\n');
    
    const blob = new Blob([storyText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${gameContext.replace(/\s+/g, '_')}_story.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [storyHistory, gameContext]);

  const regenerateContent = useCallback((originalContent: GeneratedContent) => {
    generateContent(originalContent.type, originalContent.prompt);
  }, [generateContent]);

  // Auto-generate content when player action changes
  useEffect(() => {
    if (playerAction) {
      // Small delay to avoid rapid-fire generation
      const timer = setTimeout(() => {
        generateContent('scene', `What happens after the player ${playerAction}?`);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [playerAction, generateContent]);

  return (
    <div className="w-full h-full bg-gray-100 border-2 border-gray-400 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-purple-600 text-white p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          <h2 className="font-bold text-sm">AI Story Enhancer</h2>
          <span className="text-xs opacity-75">({gameContext})</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadStory}
            className="bg-blue-500 hover:bg-blue-600 px-2 py-1 text-xs rounded"
          >
            <Download className="w-3 h-3 inline mr-1" />
            Export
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

      <div className="flex h-full">
        {/* Left Panel - Content Types and Controls */}
        <div className="w-1/3 p-3 border-r border-gray-300 bg-gray-50">
          <h3 className="font-bold text-sm mb-3">Content Types</h3>
          <div className="space-y-2 mb-4">
            {contentTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setActiveContentType(type.id as any)}
                  className={`w-full flex items-center gap-2 p-2 text-left text-sm border ${
                    activeContentType === type.id 
                      ? 'bg-purple-100 border-purple-500' 
                      : 'bg-white border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {type.name}
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-white border border-gray-300 mb-3">
            <h4 className="font-medium text-xs mb-2">Custom Prompt</h4>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder={`Describe what to generate for ${gameContext}...`}
              className="w-full h-20 p-2 border border-gray-400 text-xs resize-none"
            />
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-300 mb-3">
            <h4 className="font-medium text-xs mb-1">Current Context</h4>
            <p className="text-xs">Scene: {currentScene}</p>
            {playerAction && <p className="text-xs">Last Action: {playerAction}</p>}
          </div>

          <button
            onClick={() => generateContent(activeContentType, customPrompt || undefined)}
            disabled={isGenerating}
            className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 text-sm font-bold"
          >
            {isGenerating ? 'Generating...' : `Generate ${contentTypes.find(t => t.id === activeContentType)?.name}`}
          </button>
        </div>

        {/* Right Panel - Generated Content */}
        <div className="flex-1 p-3 overflow-y-auto">
          <h3 className="font-bold text-sm mb-3">
            Generated Content ({generatedContent.length} items)
          </h3>
          
          <div className="space-y-3">
            {generatedContent.map((content) => (
              <div key={content.id} className="border border-gray-300 bg-white p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded">
                    {content.type.toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-500">
                    {content.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                
                <div className="text-sm text-gray-800 mb-2 whitespace-pre-wrap">
                  {content.content}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(content.content)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 text-xs"
                  >
                    <Copy className="w-3 h-3 inline mr-1" />
                    Copy
                  </button>
                  <button
                    onClick={() => regenerateContent(content)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 text-xs"
                  >
                    <RefreshCw className="w-3 h-3 inline mr-1" />
                    Regenerate
                  </button>
                </div>
              </div>
            ))}
          </div>

          {generatedContent.length === 0 && (
            <div className="text-center text-gray-500 text-sm mt-8">
              <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No story content generated yet.</p>
              <p className="text-xs mt-1">Select a content type and generate your first AI-enhanced story element!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export { AITextAdventureEnhancer };
export default AITextAdventureEnhancer;