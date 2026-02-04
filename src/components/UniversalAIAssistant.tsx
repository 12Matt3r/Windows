import React, { useState, useCallback, useEffect } from 'react';
import { Bot, MessageSquare, Settings, Lightbulb, HelpCircle, Zap } from 'lucide-react';

interface UniversalAIAssistantProps {
  appContext?: string;
  currentFeature?: string;
  userAction?: string;
  onSuggestion?: (suggestion: string) => void;
  onClose?: () => void;
}

interface AIResponse {
  id: string;
  type: 'help' | 'suggestion' | 'tip' | 'enhancement';
  content: string;
  confidence: number;
  timestamp: Date;
}

interface AppIntegration {
  name: string;
  features: string[];
  suggestions: string[];
}

const UniversalAIAssistant: React.FC<UniversalAIAssistantProps> = ({ 
  appContext = 'Windows 97 Ultimate',
  currentFeature,
  userAction,
  onSuggestion,
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'suggestions' | 'enhancements'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string, timestamp: Date}[]>([]);
  const [aiResponses, setAIResponses] = useState<AIResponse[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const POLLINATIONS_TEXT_API = 'https://text.pollinations.ai';

  const appIntegrations: AppIntegration[] = [
    {
      name: 'Pollinations AI Studio',
      features: ['Image Generation', 'Text Creation', 'Audio Synthesis', 'Game Asset Creation'],
      suggestions: ['Generate character sprites', 'Create UI mockups', 'Design game environments', 'Compose background music']
    },
    {
      name: 'VJ Mixer Pro',
      features: ['Video Mixing', 'Audio Reactive', 'Live Performance', 'MIDI Control'],
      suggestions: ['Sync visual effects to music', 'Create reactive lighting', 'Design custom shaders', 'Record performance patterns']
    },
    {
      name: 'Urban Life Simulator',
      features: ['Survival Mode', 'Open World', 'Character Progression', 'Radio System'],
      suggestions: ['Optimize resource gathering', 'Plan efficient routes', 'Manage character stats', 'Discover hidden locations']
    },
    {
      name: 'FlooDead Horror Game',
      features: ['Horror Survival', 'Puzzle Solving', 'Atmospheric Audio', 'Multiple Endings'],
      suggestions: ['Analyze enemy patterns', 'Conserve limited resources', 'Use audio cues effectively', 'Solve environmental puzzles']
    }
  ];

  const currentIntegration = appIntegrations.find(app => 
    appContext.toLowerCase().includes(app.name.toLowerCase().split(' ')[0].toLowerCase())
  ) || appIntegrations[0];

  const generateChatResponse = useCallback(async (message: string) => {
    setIsProcessing(true);
    try {
      const contextPrompt = `You are a helpful AI assistant for ${appContext}. The user is currently ${currentFeature ? `using ${currentFeature}` : 'using the application'}${userAction ? ` and just ${userAction}` : ''}. Provide helpful, contextual advice. Keep responses concise and actionable.`;
      
      const response = await fetch(POLLINATIONS_TEXT_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt: `${contextPrompt}\n\nUser question: ${message}\n\nProvide a helpful response:` 
        })
      });

      const aiResponse = await response.text();
      
      const newMessage = {
        role: 'user' as const,
        content: message,
        timestamp: new Date()
      };
      
      const aiMessage = {
        role: 'assistant' as const,
        content: aiResponse.trim(),
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, newMessage, aiMessage]);

    } catch (error) {
      console.error('Failed to generate response:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [appContext, currentFeature, userAction]);

  const generateSuggestions = useCallback(() => {
    const suggestions: AIResponse[] = [];
    
    // Context-based suggestions
    if (currentIntegration) {
      currentIntegration.suggestions.forEach((suggestion, index) => {
        suggestions.push({
          id: Date.now().toString() + index,
          type: 'suggestion',
          content: suggestion,
          confidence: 0.9,
          timestamp: new Date()
        });
      });
    }

    // Feature-specific suggestions
    if (currentFeature) {
      suggestions.push({
        id: Date.now().toString() + 'feature',
        type: 'help',
        content: `Need help with ${currentFeature}? Try exploring the tooltips and context menus for additional options.`,
        confidence: 0.8,
        timestamp: new Date()
      });
    }

    // Action-based suggestions
    if (userAction) {
      suggestions.push({
        id: Date.now().toString() + 'action',
        type: 'tip',
        content: `I noticed you just ${userAction}. Consider combining this with related actions for better results.`,
        confidence: 0.7,
        timestamp: new Date()
      });
    }

    setAIResponses(suggestions);
  }, [currentIntegration, currentFeature, userAction]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    onSuggestion?.(suggestion);
    setChatInput(suggestion);
  }, [onSuggestion]);

  const sendMessage = useCallback(() => {
    if (chatInput.trim()) {
      generateChatResponse(chatInput);
      setChatInput('');
    }
  }, [chatInput, generateChatResponse]);

  // Auto-generate suggestions when context changes
  useEffect(() => {
    generateSuggestions();
  }, [currentFeature, userAction, appContext, generateSuggestions]);

  return (
    <div className="w-full h-full bg-gray-100 border-2 border-gray-400 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-blue-600 text-white p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          <h2 className="font-bold text-sm">Universal AI Assistant</h2>
          <span className="text-xs opacity-75">({appContext})</span>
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

      {/* Tab Navigation */}
      <div className="flex bg-gray-200 border-b border-gray-400">
        {[
          { id: 'chat', label: 'AI Chat', icon: MessageSquare },
          { id: 'suggestions', label: 'Suggestions', icon: Lightbulb },
          { id: 'enhancements', label: 'Enhancements', icon: Zap }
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
      <div className="flex-1 overflow-hidden">
        {activeTab === 'chat' && (
          <div className="h-full flex flex-col">
            {/* Chat Messages */}
            <div className="flex-1 p-3 overflow-y-auto bg-gray-50">
              <div className="space-y-3">
                {chatHistory.map((message, index) => (
                  <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
                      message.role === 'user' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-white border border-gray-300 text-gray-800'
                    }`}>
                      <p className="text-sm">{message.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-300 text-gray-800 px-3 py-2 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <span className="text-sm">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Chat Input */}
            <div className="p-3 border-t border-gray-300 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder={`Ask about ${appContext}...`}
                  className="flex-1 p-2 border border-gray-400 text-sm"
                />
                <button
                  onClick={sendMessage}
                  disabled={!chatInput.trim() || isProcessing}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 text-sm font-bold"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'suggestions' && (
          <div className="h-full p-3 overflow-y-auto">
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200">
              <h3 className="font-bold text-sm mb-1">Current Context</h3>
              <p className="text-xs">App: {appContext}</p>
              {currentFeature && <p className="text-xs">Feature: {currentFeature}</p>}
              {userAction && <p className="text-xs">Last Action: {userAction}</p>}
            </div>

            <h3 className="font-bold text-sm mb-3">AI Suggestions</h3>
            <div className="space-y-2">
              {aiResponses.map((response) => (
                <div
                  key={response.id}
                  onClick={() => handleSuggestionClick(response.content)}
                  className="p-3 border border-gray-300 bg-white hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-1 rounded ${
                      response.type === 'suggestion' ? 'bg-green-100 text-green-800' :
                      response.type === 'help' ? 'bg-blue-100 text-blue-800' :
                      response.type === 'tip' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {response.type.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500">
                      {Math.round(response.confidence * 100)}% confidence
                    </span>
                  </div>
                  <p className="text-sm text-gray-800">{response.content}</p>
                </div>
              ))}
            </div>

            {aiResponses.length === 0 && (
              <div className="text-center text-gray-500 text-sm mt-8">
                <Lightbulb className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No suggestions available.</p>
                <p className="text-xs mt-1">Try using different features to get personalized suggestions!</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'enhancements' && (
          <div className="h-full p-3 overflow-y-auto">
            <h3 className="font-bold text-sm mb-3">App-Specific Enhancements</h3>
            
            <div className="space-y-4">
              {currentIntegration && (
                <div className="p-3 bg-white border border-gray-300">
                  <h4 className="font-medium text-sm mb-2">{currentIntegration.name}</h4>
                  <div className="mb-3">
                    <p className="text-xs font-medium mb-1">Available Features:</p>
                    <div className="flex flex-wrap gap-1">
                      {currentIntegration.features.map((feature, index) => (
                        <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium mb-1">AI Enhancement Suggestions:</p>
                    <div className="space-y-1">
                      {currentIntegration.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="block w-full text-left text-xs bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded"
                        >
                          • {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="p-3 bg-green-50 border border-green-200">
                <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  Universal Enhancements
                </h4>
                <div className="space-y-1 text-xs">
                  <p>• Generate custom assets with AI</p>
                  <p>• Enhance gameplay with dynamic content</p>
                  <p>• Get real-time assistance and tips</p>
                  <p>• Automate repetitive tasks</p>
                  <p>• Create personalized experiences</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export { UniversalAIAssistant };
export default UniversalAIAssistant;