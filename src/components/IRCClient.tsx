import { useState, useEffect, useRef } from 'react';
import { Hash, Users, Send, Settings } from 'lucide-react';

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: Date;
  isSystem?: boolean;
}

interface Channel {
  name: string;
  topic: string;
  userCount: number;
}

const IRCClient = () => {
  const [nickname, setNickname] = useState('User' + Math.floor(Math.random() * 9999));
  const [connected, setConnected] = useState(false);
  const [currentChannel, setCurrentChannel] = useState('#windows97');
  const [messageInput, setMessageInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const channels: Channel[] = [
    { name: '#windows97', topic: 'Windows 97 Ultimate Discussion', userCount: 42 },
    { name: '#retrogaming', topic: 'Classic Games and Emulation', userCount: 87 },
    { name: '#webdev', topic: 'HTML and JavaScript Help', userCount: 56 },
    { name: '#music', topic: 'MP3s and WinAmp Skins', userCount: 34 },
    { name: '#downloads', topic: 'Shareware and Freeware', userCount: 29 },
  ];

  const users = [
    'RetroGamer',
    'WebMaster2001',
    'CoolDude99',
    'NapsterFan',
    'CodeMonkey',
    'DialupUser',
    'GeocitiesKing',
    'Y2KSurvivor',
    nickname,
  ];

  // Simulate bot messages
  useEffect(() => {
    if (connected && messages.length < 15) {
      const botMessages = [
        { user: 'RetroGamer', text: 'Anyone remember playing Doom on dial-up?' },
        { user: 'WebMaster2001', text: 'Just finished my GeoCities page! Check it out!' },
        { user: 'CoolDude99', text: 'brb, mom needs to use the phone' },
        { user: 'NapsterFan', text: 'Downloaded 500 MP3s this week lol' },
        { user: 'CodeMonkey', text: '<marquee> tags are the best!' },
        { user: 'DialupUser', text: 'Connection dropped again... stupid 56k' },
        { user: 'GeocitiesKing', text: 'My hit counter is up to 1337!' },
        { user: 'Y2KSurvivor', text: 'Remember when we thought computers would crash in 2000?' },
      ];

      const timer = setTimeout(() => {
        const randomMsg = botMessages[Math.floor(Math.random() * botMessages.length)];
        addMessage(randomMsg.user, randomMsg.text);
      }, Math.random() * 10000 + 5000);

      return () => clearTimeout(timer);
    }
  }, [connected, messages.length]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleConnect = () => {
    setConnected(true);
    addSystemMessage(`Connecting to irc.dal.net...`);
    setTimeout(() => {
      addSystemMessage(`Connected to irc.dal.net`);
      addSystemMessage(`You are now known as ${nickname}`);
      addSystemMessage(`Joining ${currentChannel}...`);
      setTimeout(() => {
        addSystemMessage(`Now talking in ${currentChannel}`);
        addSystemMessage(`Topic: ${channels.find(c => c.name === currentChannel)?.topic}`);
        addMessage('CoolDude99', `Welcome ${nickname}!`);
      }, 1000);
    }, 500);
  };

  const handleDisconnect = () => {
    setConnected(false);
    addSystemMessage(`Disconnected from server`);
  };

  const addMessage = (user: string, text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      user,
      text,
      timestamp: new Date(),
    }]);
  };

  const addSystemMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      user: 'System',
      text,
      timestamp: new Date(),
      isSystem: true,
    }]);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !connected) return;

    // Handle IRC commands
    if (messageInput.startsWith('/')) {
      const [command, ...args] = messageInput.slice(1).split(' ');
      handleCommand(command.toLowerCase(), args);
    } else {
      addMessage(nickname, messageInput);
    }

    setMessageInput('');
  };

  const handleCommand = (command: string, args: string[]) => {
    switch (command) {
      case 'nick':
        if (args[0]) {
          const oldNick = nickname;
          setNickname(args[0]);
          addSystemMessage(`You are now known as ${args[0]}`);
        }
        break;
      case 'join':
        if (args[0]) {
          const channelName = args[0].startsWith('#') ? args[0] : '#' + args[0];
          setCurrentChannel(channelName);
          addSystemMessage(`Now talking in ${channelName}`);
        }
        break;
      case 'me':
        addMessage('*', `${nickname} ${args.join(' ')}`);
        break;
      case 'quit':
        handleDisconnect();
        break;
      default:
        addSystemMessage(`Unknown command: /${command}`);
    }
  };

  const switchChannel = (channelName: string) => {
    setCurrentChannel(channelName);
    addSystemMessage(`Now talking in ${channelName}`);
    addSystemMessage(`Topic: ${channels.find(c => c.name === channelName)?.topic}`);
  };

  return (
    <div className="h-full flex flex-col bg-gray-800">
      {/* IRC Toolbar */}
      <div className="bg-gray-700 border-b border-gray-600 p-2 flex items-center gap-2">
        <Hash size={20} className="text-blue-400" />
        <span className="text-white font-bold">mIRC 6.35</span>
        <div className="flex-1"></div>
        {!connected ? (
          <button
            onClick={handleConnect}
            className="px-4 py-1 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded"
          >
            Connect
          </button>
        ) : (
          <button
            onClick={handleDisconnect}
            className="px-4 py-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded"
          >
            Disconnect
          </button>
        )}
      </div>

      {/* Main IRC Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Channel List */}
        <div className="w-48 bg-gray-900 border-r border-gray-700 overflow-y-auto">
          <div className="p-2 bg-gray-800 border-b border-gray-700">
            <h3 className="text-white font-bold text-sm">Channels</h3>
          </div>
          {connected && channels.map((channel) => (
            <button
              key={channel.name}
              onClick={() => switchChannel(channel.name)}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-800 transition-colors ${
                currentChannel === channel.name ? 'bg-gray-800 text-blue-400' : 'text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Hash size={14} />
                <span>{channel.name.replace('#', '')}</span>
              </div>
              <div className="text-xs text-gray-500 ml-5">
                {channel.userCount} users
              </div>
            </button>
          ))}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-900">
          {/* Channel Topic */}
          {connected && (
            <div className="bg-gray-800 border-b border-gray-700 p-2">
              <div className="text-white font-bold">{currentChannel}</div>
              <div className="text-xs text-gray-400">
                {channels.find(c => c.name === currentChannel)?.topic}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1 font-mono text-sm">
            {!connected && (
              <div className="text-center py-12">
                <Hash size={64} className="mx-auto text-gray-700 mb-4" />
                <p className="text-gray-500 mb-4">Not connected to any server</p>
                <p className="text-gray-600 text-xs">Click Connect to join IRC channels</p>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={msg.isSystem ? 'text-gray-500' : ''}>
                {msg.isSystem ? (
                  <span>*** {msg.text}</span>
                ) : (
                  <span>
                    <span className="text-gray-500">
                      [{msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}]
                    </span>
                    {' '}
                    <span className={msg.user === nickname ? 'text-green-400' : 'text-blue-400'}>
                      &lt;{msg.user}&gt;
                    </span>
                    {' '}
                    <span className="text-gray-200">{msg.text}</span>
                  </span>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          {connected && (
            <form onSubmit={handleSendMessage} className="bg-gray-800 border-t border-gray-700 p-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  className="flex-1 px-3 py-2 bg-gray-900 text-white border border-gray-700 rounded text-sm font-mono"
                  placeholder={`Message ${currentChannel}`}
                  disabled={!connected}
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded flex items-center gap-2"
                  disabled={!connected}
                >
                  <Send size={16} />
                </button>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Commands: /nick &lt;name&gt; | /join &lt;channel&gt; | /me &lt;action&gt; | /quit
              </div>
            </form>
          )}
        </div>

        {/* User List */}
        {connected && (
          <div className="w-40 bg-gray-900 border-l border-gray-700 overflow-y-auto">
            <div className="p-2 bg-gray-800 border-b border-gray-700 flex items-center gap-2">
              <Users size={16} className="text-gray-400" />
              <h3 className="text-white font-bold text-sm">Users ({users.length})</h3>
            </div>
            {users.map((user) => (
              <div
                key={user}
                className={`px-3 py-1 text-sm ${
                  user === nickname ? 'text-green-400 font-bold' : 'text-gray-300'
                }`}
              >
                {user}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-gray-700 border-t border-gray-600 px-3 py-1 flex items-center justify-between text-xs">
        <span className="text-gray-400">
          {connected ? `Connected to irc.dal.net` : 'Disconnected'}
        </span>
        <span className="text-gray-400">
          {connected ? `Lag: 0.5s` : ''}
        </span>
      </div>
    </div>
  );
};

export default IRCClient;
