'use client';

import { Room, Player } from '@/lib/roomStore';
import { getColorName, HORSE_COLORS } from '@/lib/gameEngine';

interface RoomLobbyProps {
  room: Room;
  currentPlayerAddress: string;
  onSelectHorse: (horseIndex: number) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onShowGuide: () => void;
  selecting?: boolean;
}

export default function RoomLobby({
  room,
  currentPlayerAddress,
  onSelectHorse,
  onStartGame,
  onLeaveRoom,
  onShowGuide,
  selecting = false,
}: RoomLobbyProps) {
  const isHost = room.hostAddress === currentPlayerAddress;
  const currentPlayer = room.players.find(p => p.address === currentPlayerAddress);
  // At least one player must have selected a horse to start
  const somePlayersReady = room.players.some(p => p.horseIndex !== null);
  const allPlayersReady = room.players.every(p => p.horseIndex !== null);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Room Header */}
      <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-2 border-purple-500 rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-3xl font-bold text-white">{room.name}</h2>
            <p className="text-gray-400">Waiting for players to choose horses...</p>
          </div>
          <button
            onClick={onLeaveRoom}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition-colors"
          >
            Leave Room
          </button>
        </div>

        {isHost && (
          <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-3 mb-4">
            <p className="text-yellow-300 text-sm">
              🎭 You are the host. Start the game when everyone is ready!
            </p>
          </div>
        )}

        <button
          onClick={onShowGuide}
          className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold transition-colors"
        >
          📖 View Game Guide (Learn About Personalities)
        </button>
      </div>

      {/* Horse Selection */}
      <div className="bg-gray-950 border-2 border-green-500 rounded-lg p-6">
        <h3 className="text-2xl font-bold text-green-400 mb-4">Choose Your Horse</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HORSE_COLORS.map((color, index) => {
            const playersOnHorse = room.players.filter(p => p.horseIndex === index);
            const isSelected = currentPlayer?.horseIndex === index;

            return (
              <div
                key={index}
                className={`bg-gray-900 border-2 rounded-lg p-6 transition-all ${
                  isSelected
                    ? 'border-green-500 ring-2 ring-green-500'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-8 h-8 rounded-full bg-${color === 'red' ? 'horseRed' : color === 'blue' ? 'horseBlue' : 'horseYellow'}`} />
                  <h4 className={`text-xl font-bold text-${color === 'red' ? 'horseRed' : color === 'blue' ? 'horseBlue' : 'horseYellow'}`}>
                    {getColorName(color)} Horse
                  </h4>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">
                    {playersOnHorse.length} {playersOnHorse.length === 1 ? 'player' : 'players'} betting on this horse:
                  </p>
                  {playersOnHorse.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {playersOnHorse.map((player, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded"
                        >
                          {player.nickname}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onSelectHorse(index)}
                  disabled={isSelected || selecting}
                  className={`w-full px-4 py-2 rounded-lg font-bold transition-colors ${
                    isSelected
                      ? 'bg-green-700 text-white cursor-default'
                      : selecting
                      ? 'bg-gray-600 text-gray-300 cursor-wait'
                      : `bg-${color === 'red' ? 'horseRed' : color === 'blue' ? 'horseBlue' : 'horseYellow'} hover:opacity-80 text-white`
                  }`}
                >
                  {selecting ? 'Placing Bet...' : isSelected ? 'Selected ✓' : 'Select This Horse (5 MON)'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Players List */}
      <div className="bg-gray-900 border-2 border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-bold text-white mb-4">
          Players ({room.players.length}/{room.maxPlayers})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {room.players.map((player, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between bg-gray-800 rounded-lg p-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{player.address === currentPlayerAddress ? '👤' : '👥'}</span>
                <div>
                  <p className="font-bold text-white">
                    {player.nickname}
                    {player.address === room.hostAddress && (
                      <span className="ml-2 text-xs bg-purple-600 px-2 py-1 rounded">HOST</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-400">
                    {player.horseIndex !== null
                      ? `Betting on ${getColorName(HORSE_COLORS[player.horseIndex])} Horse`
                      : 'Choosing horse...'}
                  </p>
                </div>
              </div>
              {player.horseIndex !== null && (
                <span className="text-green-400">✓</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Start Game Button (Host only) */}
      {isHost && (
        <button
          onClick={onStartGame}
          disabled={!somePlayersReady}
          className="w-full px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white rounded-lg font-black text-2xl transition-all shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {allPlayersReady 
            ? '🏁 START RACE!' 
            : somePlayersReady 
              ? '🏁 START RACE (Not all players ready)' 
              : '⏳ Waiting for at least 1 player to choose...'}
        </button>
      )}
    </div>
  );
}
