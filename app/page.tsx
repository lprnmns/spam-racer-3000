'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import RaceTrack from '@/components/RaceTrack';
import ChatBox, { ChatMessage } from '@/components/ChatBox';
import NicknameModal from '@/components/NicknameModal';
import GameGuide from '@/components/GameGuide';
import EliminationBanner from '@/components/EliminationBanner';
import RoomList from '@/components/RoomList';
import RoomLobby from '@/components/RoomLobby';
import SpeedDeltaFloating from '@/components/SpeedDeltaFloating';
import {
  RacerState,
  updatePosition,
  checkElimination,
  checkWinner,
  GAME_CONFIG,
  getColorName,
} from '@/lib/gameEngine';
import { getArchetypeById } from '@/lib/archetypes';
import { Room } from '@/lib/roomStore';

type GamePhase = 'rooms' | 'lobby' | 'racing' | 'finished';

interface RoomListItem {
  id: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
  gameStarted: boolean;
  players: { nickname: string; horseIndex: number | null }[];
}

// Generate a random wallet-like address for the session
function generateSessionAddress(): string {
  const chars = '0123456789abcdef';
  let address = '0x';
  for (let i = 0; i < 40; i++) {
    address += chars[Math.floor(Math.random() * chars.length)];
  }
  return address;
}

export default function Home() {
  // Simulated wallet - no blockchain interaction
  const [address, setAddress] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // State
  const [nickname, setNickname] = useState<string | null>(null);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [showGameGuide, setShowGameGuide] = useState(false);
  const [gamePhase, setGamePhase] = useState<GamePhase>('rooms');

  // Room state
  const [rooms, setRooms] = useState<RoomListItem[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [creating, setCreating] = useState(false);
  const [isSelectingHorse, setIsSelectingHorse] = useState(false);

  // Game state
  const [racerStates, setRacerStates] = useState<RacerState[]>([]);
  const [chatMessages, setChatMessages] = useState<Record<0 | 1 | 2, ChatMessage[]>>({
    0: [],
    1: [],
    2: [],
  });
  const [eliminationBanner, setEliminationBanner] = useState<{ horseIndex: number } | null>(null);
  const [speedDeltas, setSpeedDeltas] = useState<{ horseIndex: number; delta: number; id: string }[]>([]);
  const [winner, setWinner] = useState<number | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());

  // Auto-connect on mount - generate session address
  useEffect(() => {
    const storedAddress = localStorage.getItem('sessionAddress');
    if (storedAddress) {
      setAddress(storedAddress);
      setIsConnected(true);
      const storedNickname = localStorage.getItem(`nickname-${storedAddress}`);
      if (storedNickname) {
        setNickname(storedNickname);
      } else {
        setShowNicknameModal(true);
      }
    } else {
      const newAddress = generateSessionAddress();
      localStorage.setItem('sessionAddress', newAddress);
      setAddress(newAddress);
      setIsConnected(true);
      setShowNicknameModal(true);
    }
  }, []);

  // Fetch rooms list
  const fetchRooms = useCallback(async () => {
    try {
      const response = await fetch('/api/rooms');
      const data = await response.json();
      setRooms(data.rooms || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  }, []);

  useEffect(() => {
    if (gamePhase === 'rooms') {
      fetchRooms();
      const interval = setInterval(fetchRooms, 3000); // Refresh every 3s
      return () => clearInterval(interval);
    }
  }, [gamePhase, fetchRooms]);

  // Create room
  const handleCreateRoom = async (roomName: string) => {
    if (!address || !nickname) return;

    setCreating(true);
    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: roomName,
          hostAddress: address,
          hostNickname: nickname,
        }),
      });

      const data = await response.json();
      setCurrentRoom(data.room);
      setGamePhase('lobby');
      connectToRoomEvents(data.room.id);
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Failed to create room');
    } finally {
      setCreating(false);
    }
  };

  // Join room
  const handleJoinRoom = async (roomId: string) => {
    if (!address || !nickname) return;

    try {
      const response = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          playerAddress: address,
          playerNickname: nickname,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to join room');
      }

      if (data.room) {
        setCurrentRoom(data.room);
        setGamePhase('lobby');
        connectToRoomEvents(roomId);
      } else {
        throw new Error('Room data not received');
      }
    } catch (error: any) {
      console.error('Error joining room:', error);
      alert(error.message || 'Failed to join room');
    }
  };

  // Leave room
  const handleLeaveRoom = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setCurrentRoom(null);
    setGamePhase('rooms');
    setRacerStates([]);
    setChatMessages({ 0: [], 1: [], 2: [] });
  };

  // Connect to room SSE
  const connectToRoomEvents = (roomId: string) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource(`/api/rooms/${roomId}/events`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'connected') {
        console.log('Connected to room events');
        return;
      }

      handleRoomEvent(data);
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      eventSource.close();

      // If room connection fails, go back to rooms list
      alert('Lost connection to room. Returning to rooms list.');
      handleLeaveRoom();
    };

    eventSourceRef.current = eventSource;
  };

  // Handle room events from SSE
  const handleRoomEvent = (event: any) => {
    switch (event.type) {
      case 'player_joined':
      case 'player_left':
        // Refresh room state
        if (currentRoom) {
          fetch(`/api/rooms/${currentRoom.id}`)
            .then(res => res.json())
            .then(data => setCurrentRoom(data.room))
            .catch(console.error);
        }
        break;

      case 'chat_message':
        const message = event.data;
        const chatMsg: ChatMessage = {
          id: message.id,
          sender: message.sender,
          text: message.text,
          nickname: message.nickname,
          speed_delta: message.speed_delta,
          timestamp: message.timestamp,
        };

        setChatMessages(prev => ({
          ...prev,
          [message.horseIndex as 0 | 1 | 2]: [...prev[message.horseIndex as 0 | 1 | 2], chatMsg],
        }));
        break;

      case 'game_started':
        setGamePhase('racing');
        setRacerStates(event.data.racerStates);
        setCurrentRoom(event.data.room);
        startGameLoop();
        break;

      case 'game_state_update':
        if (event.data.speed_delta && event.data.speed_delta !== 0) {
          const deltaId = `delta-${Date.now()}-${Math.random()}`;
          setSpeedDeltas(prev => [...prev, {
            horseIndex: event.data.horseIndex,
            delta: event.data.speed_delta,
            id: deltaId,
          }]);
          // Remove after animation
          setTimeout(() => {
            setSpeedDeltas(prev => prev.filter(d => d.id !== deltaId));
          }, 2500);
        }
        // Only update the specific horse, not all racers
        setRacerStates(prev => {
          const updated = [...prev];
          const horseIdx = event.data.horseIndex;
          if (updated[horseIdx]) {
            updated[horseIdx] = {
              ...updated[horseIdx],
              currentSpeed: event.data.newSpeed,
              revealed: event.data.revealed || updated[horseIdx].revealed,
            };
          }
          return updated;
        });
        break;

      case 'horse_eliminated':
        setEliminationBanner({ horseIndex: event.data.horseIndex });
        setRacerStates(prev => {
          const updated = [...prev];
          const horseIdx = event.data.horseIndex;
          if (updated[horseIdx]) {
            updated[horseIdx] = {
              ...updated[horseIdx],
              eliminated: true,
              eliminatedAt: Date.now(),
              currentSpeed: 0,
            };
          }
          return updated;
        });
        break;

      case 'game_finished':
        setWinner(event.data.winner);
        setGamePhase('finished');
        if (gameLoopRef.current) {
          clearInterval(gameLoopRef.current);
        }
        break;
    }
  };

  // Select horse - INSTANT selection, no TX required
  const handleSelectHorse = async (horseIndex: number) => {
    if (!currentRoom || !address) return;

    setIsSelectingHorse(true);
    
    // Update room state IMMEDIATELY - no blockchain interaction
    try {
      await fetch(`/api/rooms/${currentRoom.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          players: currentRoom.players.map(p =>
            p.address === address ? { ...p, horseIndex } : p
          ),
        }),
      });

      // Refresh room state
      const response = await fetch(`/api/rooms/${currentRoom.id}`);
      const data = await response.json();
      setCurrentRoom(data.room);
    } catch (error: any) {
      console.error('Error updating room state:', error);
      alert('Failed to select horse. Please try again.');
    } finally {
      setIsSelectingHorse(false);
    }
  };

  // Start game (host only)
  const handleStartGame = async () => {
    if (!currentRoom || !address || currentRoom.hostAddress !== address) return;

    try {
      // Call start game API endpoint
      const response = await fetch(`/api/rooms/${currentRoom.id}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostAddress: address,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // If room not found, go back to rooms list
        if (response.status === 404 || data.error?.includes('not found')) {
          alert('Room no longer exists. Returning to rooms list.');
          handleLeaveRoom();
          return;
        }
        throw new Error(data.error || 'Failed to start game');
      }

      // The game start will be broadcast via SSE to all players
    } catch (error: any) {
      console.error('Error starting game:', error);
      alert(error.message || 'Failed to start game');
    }
  };

  // Sync positions to server periodically
  const syncPositionsToServer = useCallback(async (states: RacerState[]) => {
    if (!currentRoom) return;

    try {
      await fetch(`/api/rooms/${currentRoom.id}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          positions: states.map(r => ({ index: r.index, position: r.position })),
        }),
      });
    } catch (error) {
      // Silent fail for sync - not critical
      console.debug('Position sync failed:', error);
    }
  }, [currentRoom]);

  // Start game loop
  const startGameLoop = () => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);

    lastUpdateRef.current = Date.now();
    let syncCounter = 0;

    gameLoopRef.current = setInterval(() => {
      const now = Date.now();
      const deltaTime = now - lastUpdateRef.current;
      lastUpdateRef.current = now;

      setRacerStates(prevStates => {
        const newStates = prevStates.map(racer => updatePosition(racer, deltaTime));
        
        // Sync positions to server every 2 seconds (20 intervals at 100ms)
        syncCounter++;
        if (syncCounter >= 20) {
          syncCounter = 0;
          syncPositionsToServer(newStates);
        }
        
        return newStates;
      });
    }, GAME_CONFIG.UPDATE_INTERVAL);
  };

  // Send chat message
  const handleSendMessage = async (horseIndex: number, message: string) => {
    if (!currentRoom || !nickname || !address) return;

    try {
      await fetch(`/api/rooms/${currentRoom.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          horseIndex,
          message,
          playerAddress: address,
          nickname,
        }),
      });

      // Message will be broadcast via SSE
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 to-black text-white">
      {/* Header */}
      <header className="border-b border-green-500/30 bg-black/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black text-green-400">SPAM RACER 3000</h1>
            <p className="text-xs text-gray-400">Multiplayer Elimination Edition</p>
          </div>

          <div className="flex items-center gap-4">
            {nickname && (
              <div className="text-sm">
                <span className="text-gray-400">Playing as: </span>
                <span className="text-green-400 font-bold">{nickname}</span>
              </div>
            )}
            {isConnected && address && (
              <div className="px-3 py-2 bg-green-600 rounded-lg text-sm font-bold text-white">
                🎮 Connected
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {gamePhase === 'rooms' && (
          <RoomList
            rooms={rooms}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            creating={creating}
          />
        )}

        {gamePhase === 'lobby' && currentRoom && address && (
          <RoomLobby
            room={currentRoom}
            currentPlayerAddress={address}
            onSelectHorse={handleSelectHorse}
            onStartGame={handleStartGame}
            onLeaveRoom={handleLeaveRoom}
            onShowGuide={() => setShowGameGuide(true)}
            selecting={isSelectingHorse}
          />
        )}

        {gamePhase === 'racing' && currentRoom && (
          <div className="space-y-4">
            {/* Compact layout - race track + chat terminals in one view */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              {/* Race Track - 3 columns */}
              <div className="lg:col-span-3 relative">
                <RaceTrack racerStates={racerStates} />

                {/* Floating speed deltas */}
                {speedDeltas.map(delta => (
                  <SpeedDeltaFloating
                    key={delta.id}
                    delta={delta.delta}
                    horseIndex={delta.horseIndex}
                  />
                ))}
              </div>

              {/* Chat Terminals - 2 columns */}
              <div className="lg:col-span-2 grid grid-cols-1 gap-2">
                {racerStates.map((racer) => {
                  const archetype = getArchetypeById(racer.archetypeId);
                  return (
                    <div key={racer.index} className="h-64">
                      <ChatBox
                        horseIndex={racer.index}
                        horseColor={racer.color}
                        horseName={racer.revealed && archetype ? archetype.name : 'UNKNOWN ??'}
                        messages={chatMessages[racer.index as 0 | 1 | 2]}
                        onSendMessage={(msg) => handleSendMessage(racer.index, msg)}
                        disabled={!nickname}
                        eliminated={racer.eliminated}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Room info */}
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-sm text-gray-400">Room: </span>
                  <span className="text-white font-bold">{currentRoom.name}</span>
                </div>
                <div className="flex gap-4 text-sm">
                  <span className="text-gray-400">
                    Players: <span className="text-white">{currentRoom.players.length}</span>
                  </span>
                  <button
                    onClick={handleLeaveRoom}
                    className="text-red-400 hover:text-red-300"
                  >
                    Leave Room
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'finished' && winner !== null && currentRoom && (
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="bg-gradient-to-br from-yellow-900/50 to-orange-900/50 border-4 border-yellow-400 rounded-lg p-12">
              <h2 className="text-6xl font-black mb-4 text-yellow-400 animate-pulse">
                🏆 WINNER! 🏆
              </h2>
              <p className="text-3xl text-white mb-2">
                {getColorName(racerStates[winner].color)} Horse Wins!
              </p>
              {racerStates[winner].revealed && (
                <p className="text-xl text-gray-300">
                  ({getArchetypeById(racerStates[winner].archetypeId)?.name})
                </p>
              )}

              <div className="mt-8 space-y-4">
                <h3 className="text-2xl font-bold text-white">Winners:</h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {currentRoom.players
                    .filter(p => p.horseIndex === winner)
                    .map((player, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold"
                      >
                        🎉 {player.nickname}
                      </span>
                    ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleLeaveRoom}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-lg transition-colors"
            >
              Back to Rooms
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      {showNicknameModal && address && (
        <NicknameModal
          isOpen={showNicknameModal}
          onClose={() => setShowNicknameModal(false)}
          onSubmit={(nick) => {
            setNickname(nick);
            setShowNicknameModal(false);
          }}
          address={address}
        />
      )}

      {showGameGuide && (
        <GameGuide
          isOpen={showGameGuide}
          onClose={() => setShowGameGuide(false)}
        />
      )}

      {eliminationBanner && (
        <EliminationBanner
          horseColor={racerStates[eliminationBanner.horseIndex].color}
          horseName={
            racerStates[eliminationBanner.horseIndex].revealed
              ? getArchetypeById(racerStates[eliminationBanner.horseIndex].archetypeId)?.name || 'UNKNOWN ??'
              : 'UNKNOWN ??'
          }
          onDismiss={() => setEliminationBanner(null)}
        />
      )}
    </div>
  );
}
