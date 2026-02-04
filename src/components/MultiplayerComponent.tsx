// Multiplayer Gaming Component
import React, { useState, useEffect } from 'react';
import { Users, Wifi, WifiOff, MessageCircle, Play, Settings, UserPlus, Crown, Gamepad2 } from 'lucide-react';
import { useMultiplayer } from '../hooks/useMultiplayer';
import { usePWA } from '../hooks/usePWA';

interface MultiplayerComponentProps {
  onClose?: () => void;
}

const MultiplayerComponent: React.FC<MultiplayerComponentProps> = ({ onClose }) => {
  const {
    isConnected,
    currentRoom,
    player,
    players,
    messages,
    gameState,
    isHost,
    connectionQuality,
    connect,
    disconnect,
    createRoom,
    joinRoom,
    leaveRoom,
    invitePlayer,
    setPlayerInfo,
    setPlayerReady,
    sendChatMessage,
    updateGameState,
    createMockRoom
  } = useMultiplayer();

  const { isOnline } = usePWA();

  const [playerName, setPlayerName] = useState('');
  const [roomName, setRoomName] = useState('Windows 97 Gaming Room');
  const [roomPassword, setRoomPassword] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showJoinRoom, setShowJoinRoom] = useState(false);
  const [gameSettings, setGameSettings] = useState({
    maxPlayers: 4,
    isPrivate: false,
    gameType: 'arcade'
  });

  // Auto-connect when component mounts
  useEffect(() => {
    if (!isConnected && isOnline) {
      connect();
    }
  }, [isConnected, isOnline, connect]);

  // Load saved player name
  useEffect(() => {
    const savedName = localStorage.getItem('multiplayer_player_name');
    if (savedName) {
      setPlayerName(savedName);
      setPlayerInfo(savedName);
    }
  }, [setPlayerInfo]);

  const handleConnect = async () => {
    if (!playerName.trim()) {
      alert('Please enter a player name');
      return;
    }

    setPlayerInfo(playerName);
    localStorage.setItem('multiplayer_player_name', playerName);
    await connect();
  };

  const handleCreateRoom = async () => {
    if (!isConnected) {
      alert('Please connect to server first');
      return;
    }

    const settings = {
      ...gameSettings,
      password: gameSettings.isPrivate ? roomPassword : undefined
    };

    await createRoom(roomName, 'windows97_game', settings);
    setShowCreateRoom(false);
  };

  const handleJoinRoom = async () => {
    if (!isConnected) {
      alert('Please connect to server first');
      return;
    }

    if (!joinRoomId.trim()) {
      alert('Please enter a room ID');
      return;
    }

    await joinRoom(joinRoomId, roomPassword || undefined);
    setShowJoinRoom(false);
  };

  const handleLeaveRoom = async () => {
    await leaveRoom();
  };

  const handleSendMessage = () => {
    if (chatMessage.trim()) {
      sendChatMessage(chatMessage);
      setChatMessage('');
    }
  };

  const handleCreateMockRoom = () => {
    createMockRoom();
  };

  const getConnectionStatus = () => {
    if (!isOnline) return { text: 'Offline', color: '#FF0000', icon: WifiOff };
    if (!isConnected) return { text: 'Disconnected', color: '#FF8000', icon: WifiOff };
    
    switch (connectionQuality) {
      case 'excellent': return { text: 'Excellent', color: '#008000', icon: Wifi };
      case 'good': return { text: 'Good', color: '#008000', icon: Wifi };
      case 'fair': return { text: 'Fair', color: '#FF8000', icon: Wifi };
      case 'poor': return { text: 'Poor', color: '#FF0000', icon: WifiOff };
      default: return { text: 'Unknown', color: '#808080', icon: WifiOff };
    }
  };

  const connectionStatus = getConnectionStatus();
  const StatusIcon = connectionStatus.icon;

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: '#C0C0C0',
      border: '2px outset #808080',
      boxShadow: '4px 4px 8px rgba(0,0,0,0.5)',
      padding: '0',
      width: '600px',
      height: '500px',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000,
      fontFamily: 'MS Sans Serif, sans-serif',
      fontSize: '11px'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#000080',
        color: 'white',
        padding: '4px 8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Gamepad2 size={16} />
          <span style={{ fontWeight: 'bold' }}>Multiplayer Gaming</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '0'
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Connection Status */}
      <div style={{
        backgroundColor: '#E0E0E0',
        borderBottom: '2px inset #808080',
        padding: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StatusIcon size={16} color={connectionStatus.color} />
          <span style={{ color: connectionStatus.color, fontWeight: 'bold' }}>
            {connectionStatus.text}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {!isConnected ? (
            <div style={{ display: 'flex', gap: '4px' }}>
              <input
                type="text"
                placeholder="Player Name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                style={{
                  fontSize: '10px',
                  padding: '2px 4px',
                  border: '2px inset #808080',
                  backgroundColor: 'white'
                }}
              />
              <button
                onClick={handleConnect}
                disabled={!playerName.trim() || !isOnline}
                style={{
                  backgroundColor: '#C0C0C0',
                  border: '2px outset #808080',
                  padding: '2px 6px',
                  cursor: (!playerName.trim() || !isOnline) ? 'not-allowed' : 'pointer',
                  fontSize: '10px'
                }}
              >
                Connect
              </button>
            </div>
          ) : (
            <button
              onClick={disconnect}
              style={{
                backgroundColor: '#C0C0C0',
                border: '2px outset #808080',
                padding: '2px 6px',
                cursor: 'pointer',
                fontSize: '10px'
              }}
            >
              Disconnect
            </button>
          )}
        </div>
      </div>

      {!currentRoom ? (
        /* Room Selection */
        <div style={{ flex: 1, padding: '16px', overflow: 'auto' }}>
          {!isConnected ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Gamepad2 size={48} color="#808080" style={{ marginBottom: '16px' }} />
              <div style={{ marginBottom: '16px' }}>
                Connect to multiplayer server to start gaming
              </div>
              <button
                onClick={handleCreateMockRoom}
                style={{
                  backgroundColor: '#C0C0C0',
                  border: '2px outset #808080',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: '11px'
                }}
              >
                Try Mock Room (Demo)
              </button>
            </div>
          ) : (
            <div>
              <h3 style={{ margin: '0 0 16px 0', color: '#000' }}>Join or Create Room</h3>
              
              <div style={{ display: 'flex', gap: '16px' }}>
                {/* Create Room */}
                <div style={{ flex: 1, padding: '12px', border: '2px inset #808080' }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#000' }}>Create Room</h4>
                  
                  <div style={{ marginBottom: '8px' }}>
                    <input
                      type="text"
                      placeholder="Room Name"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      style={{
                        width: '100%',
                        fontSize: '10px',
                        padding: '4px',
                        border: '2px inset #808080',
                        backgroundColor: 'white'
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '8px', display: 'flex', gap: '8px' }}>
                    <select
                      value={gameSettings.gameType}
                      onChange={(e) => setGameSettings(prev => ({ ...prev, gameType: e.target.value }))}
                      style={{
                        flex: 1,
                        fontSize: '10px',
                        padding: '2px',
                        border: '2px inset #808080',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="arcade">Arcade</option>
                      <option value="racing">Racing</option>
                      <option value="puzzle">Puzzle</option>
                      <option value="action">Action</option>
                    </select>
                    
                    <select
                      value={gameSettings.maxPlayers}
                      onChange={(e) => setGameSettings(prev => ({ ...prev, maxPlayers: parseInt(e.target.value) }))}
                      style={{
                        width: '60px',
                        fontSize: '10px',
                        padding: '2px',
                        border: '2px inset #808080',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={4}>4</option>
                      <option value={6}>6</option>
                      <option value={8}>8</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
                      <input
                        type="checkbox"
                        checked={gameSettings.isPrivate}
                        onChange={(e) => setGameSettings(prev => ({ ...prev, isPrivate: e.target.checked }))}
                      />
                      Private Room
                    </label>
                    
                    {gameSettings.isPrivate && (
                      <input
                        type="password"
                        placeholder="Room Password"
                        value={roomPassword}
                        onChange={(e) => setRoomPassword(e.target.value)}
                        style={{
                          width: '100%',
                          fontSize: '10px',
                          padding: '4px',
                          marginTop: '4px',
                          border: '2px inset #808080',
                          backgroundColor: 'white'
                        }}
                      />
                    )}
                  </div>

                  <button
                    onClick={handleCreateRoom}
                    style={{
                      width: '100%',
                      backgroundColor: '#C0C0C0',
                      border: '2px outset #808080',
                      padding: '6px',
                      cursor: 'pointer',
                      fontSize: '11px'
                    }}
                  >
                    Create Room
                  </button>
                </div>

                {/* Join Room */}
                <div style={{ flex: 1, padding: '12px', border: '2px inset #808080' }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#000' }}>Join Room</h4>
                  
                  <div style={{ marginBottom: '8px' }}>
                    <input
                      type="text"
                      placeholder="Room ID"
                      value={joinRoomId}
                      onChange={(e) => setJoinRoomId(e.target.value)}
                      style={{
                        width: '100%',
                        fontSize: '10px',
                        padding: '4px',
                        border: '2px inset #808080',
                        backgroundColor: 'white'
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <input
                      type="password"
                      placeholder="Password (if required)"
                      value={roomPassword}
                      onChange={(e) => setRoomPassword(e.target.value)}
                      style={{
                        width: '100%',
                        fontSize: '10px',
                        padding: '4px',
                        border: '2px inset #808080',
                        backgroundColor: 'white'
                      }}
                    />
                  </div>

                  <button
                    onClick={handleJoinRoom}
                    disabled={!joinRoomId.trim()}
                    style={{
                      width: '100%',
                      backgroundColor: '#C0C0C0',
                      border: '2px outset #808080',
                      padding: '6px',
                      cursor: !joinRoomId.trim() ? 'not-allowed' : 'pointer',
                      fontSize: '11px'
                    }}
                  >
                    Join Room
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Game Room */
        <div style={{ flex: 1, display: 'flex' }}>
          {/* Players Panel */}
          <div style={{ width: '200px', borderRight: '2px inset #808080', padding: '8px', overflow: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
              <Users size={14} />
              <span style={{ fontWeight: 'bold' }}>Players ({players.length}/{currentRoom.maxPlayers})</span>
            </div>
            
            {players.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px',
                  marginBottom: '2px',
                  backgroundColor: p.id === player?.id ? '#E0E0FF' : '#F0F0F0',
                  border: '1px solid #C0C0C0'
                }}
              >
                {p.id === currentRoom.hostId && <Crown size={12} color="#FFD700" />}
                <div style={{ 
                  width: '16px', 
                  height: '16px', 
                  backgroundColor: '#808080', 
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8px',
                  color: 'white'
                }}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '10px', flex: 1 }}>
                  {p.name}
                  {p.id === player?.id && ' (You)'}
                </span>
                {p.isReady && (
                  <div style={{ width: '8px', height: '8px', backgroundColor: '#00FF00', borderRadius: '50%' }} />
                )}
              </div>
            ))}

            <div style={{ marginTop: '12px' }}>
              <button
                onClick={() => setPlayerReady(!player?.isReady)}
                disabled={!player}
                style={{
                  width: '100%',
                  backgroundColor: player?.isReady ? '#00FF00' : '#C0C0C0',
                  border: '2px outset #808080',
                  padding: '4px',
                  cursor: !player ? 'not-allowed' : 'pointer',
                  fontSize: '10px'
                }}
              >
                {player?.isReady ? 'Ready!' : 'Not Ready'}
              </button>

              <button
                onClick={handleLeaveRoom}
                style={{
                  width: '100%',
                  marginTop: '4px',
                  backgroundColor: '#FF8080',
                  border: '2px outset #808080',
                  padding: '4px',
                  cursor: 'pointer',
                  fontSize: '10px'
                }}
              >
                Leave Room
              </button>
            </div>
          </div>

          {/* Chat and Game Area */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Chat Messages */}
            <div style={{ flex: 1, padding: '8px', overflow: 'auto', borderBottom: '2px inset #808080' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                <MessageCircle size={14} />
                <span style={{ fontWeight: 'bold' }}>Chat</span>
              </div>
              
              <div style={{ height: '200px', overflow: 'auto', border: '2px inset #808080', padding: '4px', backgroundColor: 'white' }}>
                {messages.map((msg) => (
                  <div key={msg.id} style={{ marginBottom: '4px', fontSize: '10px' }}>
                    <span style={{ fontWeight: 'bold', color: '#000080' }}>
                      {msg.playerName}:
                    </span>
                    <span style={{ marginLeft: '4px' }}>{msg.message}</span>
                    <span style={{ marginLeft: '8px', fontSize: '8px', color: '#808080' }}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  style={{
                    flex: 1,
                    fontSize: '10px',
                    padding: '4px',
                    border: '2px inset #808080',
                    backgroundColor: 'white'
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim()}
                  style={{
                    backgroundColor: '#C0C0C0',
                    border: '2px outset #808080',
                    padding: '4px 8px',
                    cursor: !chatMessage.trim() ? 'not-allowed' : 'pointer',
                    fontSize: '10px'
                  }}
                >
                  Send
                </button>
              </div>
            </div>

            {/* Game Controls */}
            <div style={{ padding: '8px', borderTop: '2px inset #808080' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '10px' }}>
                    Room: {currentRoom.name} ({currentRoom.gameType})
                  </div>
                  <div style={{ fontSize: '10px', color: '#666' }}>
                    Host: {currentRoom.hostId === player?.id ? 'You' : 'Other Player'}
                  </div>
                </div>

                {isHost && (
                  <button
                    style={{
                      backgroundColor: '#C0C0C0',
                      border: '2px outset #808080',
                      padding: '6px 12px',
                      cursor: 'pointer',
                      fontSize: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Play size={12} />
                    Start Game
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiplayerComponent;