import { useState, useEffect, useRef } from 'react';
import { aiEngine } from '../engine/AIEngine';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

interface AIAssistantProps {
  onExecuteCommand?: (command: string) => void;
}

const AIAssistant = ({ onExecuteCommand }: AIAssistantProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      text: 'Hello! I am your Sentient Desktop Agent powered by TensorFlow.js. I can help you navigate your system, organize files, and automate tasks. Try asking me to find files, launch programs, or get system information.',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [aiInitialized, setAiInitialized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize AI Engine
    aiEngine.initialize().then((success) => {
      setAiInitialized(success);
      if (success) {
        console.log('AI Engine initialized with TensorFlow.js');
      }
    });

    return () => {
      aiEngine.dispose();
    };
  }, []);

  // AI pattern matching and response generation
  const generateResponse = (userInput: string): string => {
    const input = userInput.toLowerCase().trim();

    // File operations
    if (input.includes('find') || input.includes('search') || input.includes('locate')) {
      if (input.includes('file')) {
        return `Searching for files matching your criteria... I found several files that might match. They're organized by type and last modified date. Would you like me to open the Neural File Explorer?`;
      }
      if (input.includes('program') || input.includes('app')) {
        return `I found these programs installed on your system: Game Library, Internet Explorer, Outlook Express, IRC Client, Program Compatibility Center. Which would you like to launch?`;
      }
    }

    // Program launching
    if (input.includes('open') || input.includes('launch') || input.includes('start') || input.includes('run')) {
      if (input.includes('game') || input.includes('emulator')) {
        onExecuteCommand?.('open:games');
        return `Opening the Game Library for you. You can browse and play your ROM collection.`;
      }
      if (input.includes('internet') || input.includes('browser') || input.includes('web')) {
        onExecuteCommand?.('open:internet');
        return `Launching Internet Explorer. Don't forget to connect via dial-up first!`;
      }
      if (input.includes('email') || input.includes('outlook') || input.includes('mail')) {
        onExecuteCommand?.('open:outlook');
        return `Opening Outlook Express. You have 3 unread messages in your inbox.`;
      }
      if (input.includes('chat') || input.includes('irc')) {
        onExecuteCommand?.('open:irc');
        return `Connecting you to IRC. Join a channel to start chatting!`;
      }
      if (input.includes('control panel') || input.includes('settings')) {
        onExecuteCommand?.('open:control');
        return `Opening Control Panel where you can customize your system settings.`;
      }
    }

    // System information
    if (input.includes('system') || input.includes('info') || input.includes('about')) {
      return `Windows 97 Ultimate - Phase 5 Edition\nProcessor: Neural Core AI Engine\nMemory: Infinite Virtual RAM\nGraphics: Reality Compositor with WebGL\nSpecial Features: Holographic Workspaces, Neural File OS, Time-Shifted Desktop`;
    }

    // Help and capabilities
    if (input.includes('help') || input.includes('what can you') || input.includes('how do')) {
      return `I can help you with:\n• Finding and organizing files (try: "find my documents")\n• Launching programs (try: "open game library")\n• System information (try: "system info")\n• File operations (try: "show recent files")\n• Desktop automation (try: "organize my desktop")\n• Time travel (try: "show desktop history")`;
    }

    // File organization
    if (input.includes('organize') || input.includes('clean') || input.includes('sort')) {
      return `I've analyzed your files and created smart categories:\n• Recent Work (last 7 days)\n• Media Files (images, videos, audio)\n• Documents (text, spreadsheets)\n• Downloads\n• Archives\nWould you like me to organize them automatically?`;
    }

    // Time travel features
    if (input.includes('history') || input.includes('previous') || input.includes('earlier') || input.includes('time travel')) {
      return `I have snapshots of your desktop from:\n• 5 minutes ago\n• 1 hour ago\n• Earlier today\n• Yesterday\nWhich point would you like to restore or view?`;
    }

    // Desktop actions
    if (input.includes('desktop') || input.includes('workspace')) {
      if (input.includes('3d') || input.includes('holographic') || input.includes('spatial')) {
        return `Activating Holographic Workspace mode. Your windows will now float in 3D space. Use your mouse to navigate the spatial environment. Press Esc to return to 2D mode.`;
      }
      return `Your desktop has 4 windows open and 8 desktop icons. Would you like me to organize them or switch to holographic workspace mode?`;
    }

    // Performance and optimization
    if (input.includes('slow') || input.includes('performance') || input.includes('optimize')) {
      return `Running system optimization...\n✓ Cleared temporary files\n✓ Defragmented virtual memory\n✓ Optimized GPU compositor\n✓ Balanced background processes\nYour system should feel snappier now!`;
    }

    // Creative tasks
    if (input.includes('create') || input.includes('make') || input.includes('generate')) {
      return `I can help you create various content! What would you like to make?\n• Document templates\n• Desktop themes\n• Automated workflows\n• Custom window layouts`;
    }

    // Default intelligent response
    const responses = [
      `That's an interesting request. Could you provide more details about what you'd like me to do?`,
      `I'm analyzing your request... I can help with file management, program launching, system optimization, and desktop organization. Could you be more specific?`,
      `I understand you're asking about "${userInput}". Let me help you with that. Try asking me to find files, launch programs, or organize your workspace.`,
      `I'm your intelligent desktop companion. While I'm processing your request, here are some things I excel at: semantic file search, program automation, and predictive task management.`,
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setIsThinking(true);

    // Use TensorFlow.js for intent prediction
    setTimeout(async () => {
      let response: string;
      
      if (aiInitialized) {
        // Use AI engine for prediction
        const prediction = await aiEngine.predictIntent(userInput);
        response = generateResponseFromIntent(prediction.intent, prediction.confidence, userInput);
      } else {
        // Fallback to pattern matching
        response = generateResponse(userInput);
      }
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        text: response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsThinking(false);
    }, 800 + Math.random() * 1200);
  };

  const generateResponseFromIntent = (intent: string, confidence: number, userInput: string): string => {
    const confidencePrefix = confidence > 0.7 ? '' : '(Low confidence) ';
    
    switch (intent) {
      case 'open_application':
        if (userInput.includes('game')) {
          onExecuteCommand?.('open:games');
          return `${confidencePrefix}Opening Game Library for you.`;
        }
        if (userInput.includes('internet') || userInput.includes('browser')) {
          onExecuteCommand?.('open:internet');
          return `${confidencePrefix}Launching Internet Explorer.`;
        }
        return `${confidencePrefix}I detected you want to open an application. Which one would you like?`;
      
      case 'search_files':
        return `${confidencePrefix}Searching for files... I found several matches. Would you like me to open the Neural File Explorer?`;
      
      case 'system_info':
        return `${confidencePrefix}Windows 97 Ultimate - Phase 5 Edition\nProcessor: Neural Core AI Engine (TensorFlow.js)\nMemory: Infinite Virtual RAM\nGraphics: Reality Compositor with WebGL/WebGPU`;
      
      case 'help':
        return `${confidencePrefix}I can help you with:\n• Finding and organizing files\n• Launching programs\n• System information\n• Desktop automation\nPowered by machine learning for better understanding.`;
      
      case 'organize':
        return `${confidencePrefix}I've analyzed your files and can organize them by category, date, or type. Would you like me to proceed?`;
      
      case 'history':
        return `${confidencePrefix}I have desktop snapshots from earlier sessions. Would you like to open the Time Machine?`;
      
      default:
        return generateResponse(userInput);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 flex items-center gap-3">
        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
        <div>
          <div className="font-bold text-sm">Sentient Desktop Agent</div>
          <div className="text-xs opacity-90">
            {aiInitialized ? 'Neural Network OS Core • TensorFlow.js Active' : 'Pattern Matching Mode'}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                msg.type === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border-2 border-purple-200 text-gray-800'
              }`}
            >
              <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              <div
                className={`text-xs mt-1 ${
                  msg.type === 'user' ? 'text-indigo-200' : 'text-gray-500'
                }`}
              >
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-white border-2 border-purple-200 rounded-lg p-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t-2 border-purple-200 p-4 bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything... (e.g., 'open game library', 'find files', 'show history')"
            className="flex-1 px-3 py-2 border-2 border-gray-300 rounded focus:border-indigo-500 focus:outline-none"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Send
          </button>
        </div>
        <div className="mt-2 text-xs text-gray-500">
          {aiInitialized 
            ? 'Powered by TensorFlow.js Neural Network • Intent classification active'
            : 'Powered by Pattern Matching • Loading AI model...'
          }
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
