// Multiplayer Service for Real-time Gaming
// Handles real-time communication and multiplayer game features

export interface Player {
  id: string;
  name: string;
  avatar?: string;
  isReady: boolean;
  position?: { x: number; y: number; z?: number };
  status: 'online' | 'away' | 'offline';
  lastSeen: number;
}

export interface GameRoom {
  id: string;
  name: string;
  hostId: string;
  players: Map<string, Player>;
  maxPlayers: number;
  gameType: string;
  settings: Record<string, any>;
  createdAt: number;
  isPrivate: boolean;
  password?: string;
}

export interface GameEvent {
  id: string;
  type: 'player_join' | 'player_leave' | 'player_move' | 'game_start' | 'game_end' | 'chat_message' | 'game_action';
  playerId: string;
  data: any;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
  type: 'chat' | 'system' | 'game';
}

export interface MultiplayerState {
  isConnected: boolean;
  currentRoom: GameRoom | null;
  player: Player | null;
  players: Player[];
  messages: ChatMessage[];
  gameState: any;
  isHost: boolean;
  connectionQuality: 'excellent' | 'good' | 'fair' | 'poor' | 'disconnected';
}

class MultiplayerService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private heartbeatInterval: number | null = null;
  private messageHandlers = new Map<string, (data: any) => void>();
  private state: MultiplayerState = {
    isConnected: false,
    currentRoom: null,
    player: null,
    players: [],
    messages: [],
    gameState: null,
    isHost: false,
    connectionQuality: 'disconnected'
  };

  // Connection management
  async connect(serverUrl: string = 'ws://localhost:8080'): Promise<boolean> {
    try {
      this.ws = new WebSocket(serverUrl);
      
      this.ws.onopen = () => {
        console.log('Connected to multiplayer server');
        this.reconnectAttempts = 0;
        this.state.isConnected = true;
        this.state.connectionQuality = 'excellent';
        this.startHeartbeat();
        this.emit('connected', {});
      };

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data);
      };

      this.ws.onclose = () => {
        console.log('Disconnected from multiplayer server');
        this.state.isConnected = false;
        this.state.connectionQuality = 'disconnected';
        this.stopHeartbeat();
        this.emit('disconnected', {});
        this.attemptReconnect(serverUrl);
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.state.connectionQuality = 'disconnected';
        this.emit('error', { error });
      };

      return true;
    } catch (error) {
      console.error('Failed to connect to multiplayer server:', error);
      return false;
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.state.isConnected = false;
    this.state.connectionQuality = 'disconnected';
    this.stopHeartbeat();
    this.state.currentRoom = null;
    this.state.players = [];
    this.state.messages = [];
  }

  private attemptReconnect(serverUrl: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
      
      setTimeout(() => {
        this.connect(serverUrl);
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.log('Max reconnection attempts reached');
      this.emit('connection_failed', {});
    }
  }

  private startHeartbeat() {
    this.heartbeatInterval = window.setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send('ping', {});
      }
    }, 30000); // 30 seconds
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Room management
  async createRoom(name: string, gameType: string, settings: Record<string, any> = {}): Promise<string | null> {
    if (!this.state.isConnected) {
      throw new Error('Not connected to server');
    }

    const roomData = {
      name,
      gameType,
      settings,
      maxPlayers: settings.maxPlayers || 4,
      isPrivate: settings.isPrivate || false,
      password: settings.password
    };

    this.send('create_room', roomData);
    return null; // Will be set when room is created
  }

  async joinRoom(roomId: string, password?: string): Promise<boolean> {
    if (!this.state.isConnected) {
      throw new Error('Not connected to server');
    }

    this.send('join_room', { roomId, password });
    return true;
  }

  async leaveRoom(): Promise<void> {
    if (this.state.currentRoom && this.state.isConnected) {
      this.send('leave_room', { roomId: this.state.currentRoom.id });
    }
  }

  async invitePlayer(playerId: string): Promise<boolean> {
    if (!this.state.currentRoom || !this.state.isHost) {
      throw new Error('Must be host to invite players');
    }

    this.send('invite_player', {
      roomId: this.state.currentRoom.id,
      playerId
    });

    return true;
  }

  // Player management
  setPlayerInfo(name: string, avatar?: string): void {
    this.state.player = {
      id: this.generateId(),
      name,
      avatar,
      isReady: false,
      status: 'online',
      lastSeen: Date.now()
    };

    if (this.state.isConnected) {
      this.send('set_player_info', this.state.player);
    }
  }

  setPlayerReady(ready: boolean): void {
    if (this.state.player) {
      this.state.player.isReady = ready;
      
      if (this.state.currentRoom && this.state.isConnected) {
        this.send('player_ready', {
          playerId: this.state.player.id,
          ready
        });
      }
    }
  }

  updatePlayerPosition(position: { x: number; y: number; z?: number }): void {
    if (this.state.player) {
      this.state.player.position = position;
      
      if (this.state.currentRoom && this.state.isConnected) {
        this.send('player_move', {
          playerId: this.state.player.id,
          position
        });
      }
    }
  }

  // Chat functionality
  sendChatMessage(message: string, type: 'chat' | 'game' = 'chat'): void {
    if (!this.state.player || !this.state.currentRoom) {
      return;
    }

    const chatMessage: ChatMessage = {
      id: this.generateId(),
      playerId: this.state.player.id,
      playerName: this.state.player.name,
      message,
      timestamp: Date.now(),
      type
    };

    this.state.messages.push(chatMessage);

    if (this.state.isConnected) {
      this.send('chat_message', chatMessage);
    }

    this.emit('chat_message', chatMessage);
  }

  // Game state synchronization
  updateGameState(gameState: any): void {
    this.state.gameState = gameState;
    
    if (this.state.currentRoom && this.state.isConnected && this.state.isHost) {
      this.send('game_state_update', gameState);
    }
  }

  // Communication
  private send(type: string, data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = {
        type,
        data,
        timestamp: Date.now(),
        playerId: this.state.player?.id
      };
      
      this.ws.send(JSON.stringify(message));
    }
  }

  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data);
      
      switch (message.type) {
        case 'room_created':
          this.handleRoomCreated(message.data);
          break;
        case 'room_joined':
          this.handleRoomJoined(message.data);
          break;
        case 'room_left':
          this.handleRoomLeft(message.data);
          break;
        case 'player_joined':
          this.handlePlayerJoined(message.data);
          break;
        case 'player_left':
          this.handlePlayerLeft(message.data);
          break;
        case 'player_moved':
          this.handlePlayerMoved(message.data);
          break;
        case 'chat_message':
          this.handleChatMessage(message.data);
          break;
        case 'game_state_update':
          this.handleGameStateUpdate(message.data);
          break;
        case 'game_started':
          this.handleGameStarted(message.data);
          break;
        case 'game_ended':
          this.handleGameEnded(message.data);
          break;
        case 'pong':
          this.handlePong();
          break;
        default:
          console.log('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  }

  // Message handlers
  private handleRoomCreated(data: any): void {
    this.state.currentRoom = {
      id: data.id,
      name: data.name,
      hostId: data.hostId,
      players: new Map(data.players),
      maxPlayers: data.maxPlayers,
      gameType: data.gameType,
      settings: data.settings,
      createdAt: data.createdAt,
      isPrivate: data.isPrivate
    };
    this.state.isHost = this.state.player?.id === data.hostId;
    this.emit('room_created', this.state.currentRoom);
  }

  private handleRoomJoined(data: any): void {
    this.state.currentRoom = {
      id: data.id,
      name: data.name,
      hostId: data.hostId,
      players: new Map(data.players),
      maxPlayers: data.maxPlayers,
      gameType: data.gameType,
      settings: data.settings,
      createdAt: data.createdAt,
      isPrivate: data.isPrivate
    };
    this.state.isHost = this.state.player?.id === data.hostId;
    this.state.players = Array.from(this.state.currentRoom.players.values());
    this.emit('room_joined', this.state.currentRoom);
  }

  private handleRoomLeft(data: any): void {
    this.state.currentRoom = null;
    this.state.players = [];
    this.state.messages = [];
    this.state.gameState = null;
    this.state.isHost = false;
    this.emit('room_left', data);
  }

  private handlePlayerJoined(data: any): void {
    if (this.state.currentRoom) {
      this.state.currentRoom.players.set(data.player.id, data.player);
      this.state.players = Array.from(this.state.currentRoom.players.values());
      this.emit('player_joined', data.player);
    }
  }

  private handlePlayerLeft(data: any): void {
    if (this.state.currentRoom) {
      this.state.currentRoom.players.delete(data.playerId);
      this.state.players = Array.from(this.state.currentRoom.players.values());
      this.emit('player_left', data.playerId);
    }
  }

  private handlePlayerMoved(data: any): void {
    const player = this.state.players.find(p => p.id === data.playerId);
    if (player) {
      player.position = data.position;
      this.emit('player_moved', { playerId: data.playerId, position: data.position });
    }
  }

  private handleChatMessage(data: ChatMessage): void {
    this.state.messages.push(data);
    this.emit('chat_message', data);
  }

  private handleGameStateUpdate(data: any): void {
    this.state.gameState = data;
    this.emit('game_state_update', data);
  }

  private handleGameStarted(data: any): void {
    this.emit('game_started', data);
  }

  private handleGameEnded(data: any): void {
    this.emit('game_ended', data);
  }

  private handlePong(): void {
    this.state.connectionQuality = 'excellent';
  }

  // Event system
  on(event: string, handler: (data: any) => void): void {
    if (!this.messageHandlers.has(event)) {
      this.messageHandlers.set(event, new Set());
    }
    this.messageHandlers.get(event)!.add(handler);
  }

  off(event: string, handler: (data: any) => void): void {
    const handlers = this.messageHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  private emit(event: string, data: any): void {
    const handlers = this.messageHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  // Utility methods
  getState(): MultiplayerState {
    return { ...this.state };
  }

  private generateId(): string {
    return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Mock data for development
  createMockRoom(): void {
    this.state.currentRoom = {
      id: 'mock_room_1',
      name: 'Mock Game Room',
      hostId: 'mock_host',
      players: new Map([
        ['mock_host', {
          id: 'mock_host',
          name: 'Host Player',
          isReady: true,
          status: 'online',
          lastSeen: Date.now()
        }]
      ]),
      maxPlayers: 4,
      gameType: 'mock_game',
      settings: {},
      createdAt: Date.now(),
      isPrivate: false
    };
    this.state.players = Array.from(this.state.currentRoom.players.values());
    this.state.isHost = true;
  }
}

// Create global multiplayer service
export const multiplayerService = new MultiplayerService();

export default multiplayerService;