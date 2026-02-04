// React Hook for Multiplayer Features
import { useState, useEffect, useCallback, useRef } from 'react';
import { multiplayerService, Player, GameRoom, ChatMessage, MultiplayerState } from '../services/multiplayer';
import { cloudSync } from '../services/cloudSync';

interface UseMultiplayerResult extends MultiplayerState {
  // Connection
  connect: (serverUrl?: string) => Promise<boolean>;
  disconnect: () => void;
  
  // Room management
  createRoom: (name: string, gameType: string, settings?: Record<string, any>) => Promise<string | null>;
  joinRoom: (roomId: string, password?: string) => Promise<boolean>;
  leaveRoom: () => Promise<void>;
  invitePlayer: (playerId: string) => Promise<boolean>;
  
  // Player management
  setPlayerInfo: (name: string, avatar?: string) => void;
  setPlayerReady: (ready: boolean) => void;
  updatePlayerPosition: (position: { x: number; y: number; z?: number }) => void;
  
  // Chat
  sendChatMessage: (message: string, type?: 'chat' | 'game') => void;
  
  // Game state
  updateGameState: (gameState: any) => void;
  
  // Utility
  createMockRoom: () => void;
}

export function useMultiplayer(): UseMultiplayerResult {
  const [state, setState] = useState<MultiplayerState>(multiplayerService.getState());
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  // Update state from service
  const updateState = useCallback(() => {
    setState(multiplayerService.getState());
  }, []);

  // Connection functions
  const connect = useCallback(async (serverUrl?: string): Promise<boolean> => {
    try {
      const success = await multiplayerService.connect(serverUrl);
      updateState();
      return success;
    } catch (error) {
      console.error('Failed to connect:', error);
      return false;
    }
  }, [updateState]);

  const disconnect = useCallback(() => {
    multiplayerService.disconnect();
    updateState();
  }, [updateState]);

  // Room management
  const createRoom = useCallback(async (
    name: string, 
    gameType: string, 
    settings: Record<string, any> = {}
  ): Promise<string | null> => {
    try {
      const roomId = await multiplayerService.createRoom(name, gameType, settings);
      
      // Sync room creation to cloud
      await cloudSync.queueSync({
        type: 'game',
        data: {
          action: 'create_room',
          roomName: name,
          gameType,
          settings
        },
        version: '1.0.0'
      });
      
      return roomId;
    } catch (error) {
      console.error('Failed to create room:', error);
      return null;
    }
  }, []);

  const joinRoom = useCallback(async (roomId: string, password?: string): Promise<boolean> => {
    try {
      const success = await multiplayerService.joinRoom(roomId, password);
      
      if (success) {
        // Sync room join to cloud
        await cloudSync.queueSync({
          type: 'game',
          data: {
            action: 'join_room',
            roomId
          },
          version: '1.0.0'
        });
      }
      
      return success;
    } catch (error) {
      console.error('Failed to join room:', error);
      return false;
    }
  }, []);

  const leaveRoom = useCallback(async (): Promise<void> => {
    try {
      await multiplayerService.leaveRoom();
      
      // Sync room leave to cloud
      await cloudSync.queueSync({
        type: 'game',
        data: {
          action: 'leave_room'
        },
        version: '1.0.0'
      });
    } catch (error) {
      console.error('Failed to leave room:', error);
    }
  }, []);

  const invitePlayer = useCallback(async (playerId: string): Promise<boolean> => {
    try {
      return await multiplayerService.invitePlayer(playerId);
    } catch (error) {
      console.error('Failed to invite player:', error);
      return false;
    }
  }, []);

  // Player management
  const setPlayerInfo = useCallback((name: string, avatar?: string) => {
    multiplayerService.setPlayerInfo(name, avatar);
    updateState();
  }, [updateState]);

  const setPlayerReady = useCallback((ready: boolean) => {
    multiplayerService.setPlayerReady(ready);
    updateState();
  }, [updateState]);

  const updatePlayerPosition = useCallback((position: { x: number; y: number; z?: number }) => {
    multiplayerService.updatePlayerPosition(position);
  }, []);

  // Chat
  const sendChatMessage = useCallback((message: string, type: 'chat' | 'game' = 'chat') => {
    multiplayerService.sendChatMessage(message, type);
    
    // Sync chat messages to cloud for persistence
    cloudSync.queueSync({
      type: 'game',
      data: {
        action: 'chat_message',
        message,
        type
      },
      version: '1.0.0'
    });
  }, []);

  // Game state
  const updateGameState = useCallback((gameState: any) => {
    multiplayerService.updateGameState(gameState);
  }, []);

  // Utility
  const createMockRoom = useCallback(() => {
    multiplayerService.createMockRoom();
    updateState();
  }, [updateState]);

  // Event listeners
  useEffect(() => {
    const handleConnected = () => updateState();
    const handleDisconnected = () => updateState();
    const handleRoomCreated = () => updateState();
    const handleRoomJoined = () => updateState();
    const handleRoomLeft = () => updateState();
    const handlePlayerJoined = () => updateState();
    const handlePlayerLeft = () => updateState();
    const handlePlayerMoved = () => updateState();
    const handleChatMessage = () => updateState();
    const handleGameStateUpdate = () => updateState();
    const handleGameStarted = () => updateState();
    const handleGameEnded = () => updateState();

    // Add event listeners
    multiplayerService.on('connected', handleConnected);
    multiplayerService.on('disconnected', handleDisconnected);
    multiplayerService.on('room_created', handleRoomCreated);
    multiplayerService.on('room_joined', handleRoomJoined);
    multiplayerService.on('room_left', handleRoomLeft);
    multiplayerService.on('player_joined', handlePlayerJoined);
    multiplayerService.on('player_left', handlePlayerLeft);
    multiplayerService.on('player_moved', handlePlayerMoved);
    multiplayerService.on('chat_message', handleChatMessage);
    multiplayerService.on('game_state_update', handleGameStateUpdate);
    multiplayerService.on('game_started', handleGameStarted);
    multiplayerService.on('game_ended', handleGameEnded);

    // Cleanup
    return () => {
      multiplayerService.off('connected', handleConnected);
      multiplayerService.off('disconnected', handleDisconnected);
      multiplayerService.off('room_created', handleRoomCreated);
      multiplayerService.off('room_joined', handleRoomJoined);
      multiplayerService.off('room_left', handleRoomLeft);
      multiplayerService.off('player_joined', handlePlayerJoined);
      multiplayerService.off('player_left', handlePlayerLeft);
      multiplayerService.off('player_moved', handlePlayerMoved);
      multiplayerService.off('chat_message', handleChatMessage);
      multiplayerService.off('game_state_update', handleGameStateUpdate);
      multiplayerService.off('game_started', handleGameStarted);
      multiplayerService.off('game_ended', handleGameEnded);
    };
  }, [updateState]);

  // Auto-reconnect logic
  useEffect(() => {
    if (!state.isConnected && state.connectionQuality === 'disconnected') {
      reconnectTimeoutRef.current = setTimeout(() => {
        if (!state.isConnected) {
          console.log('Attempting to reconnect...');
          connect();
        }
      }, 5000);
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [state.isConnected, state.connectionQuality, connect]);

  return {
    ...state,
    connect,
    disconnect,
    createRoom,
    joinRoom,
    leaveRoom,
    invitePlayer,
    setPlayerInfo,
    setPlayerReady,
    updatePlayerPosition,
    sendChatMessage,
    updateGameState,
    createMockRoom
  };
}

export default useMultiplayer;