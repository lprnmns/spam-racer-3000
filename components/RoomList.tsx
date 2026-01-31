'use client';

import { useState } from 'react';

interface RoomListItem {
  id: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
  gameStarted: boolean;
  players: { nickname: string; horseIndex: number | null }[];
}

interface RoomListProps {
  rooms: RoomListItem[];
  onCreateRoom: (roomName: string) => void;
  onJoinRoom: (roomId: string) => void;
  creating: boolean;
}

export default function RoomList({ rooms, onCreateRoom, onJoinRoom, creating }: RoomListProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [roomName, setRoomName] = useState('');

  const handleCreate = () => {
    if (roomName.trim()) {
      onCreateRoom(roomName.trim());
      setRoomName('');
      setShowCreateModal(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-green-400">Active Rooms</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          disabled={creating}
          className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold transition-colors disabled:opacity-50"
        >
          + Create Room
        </button>
      </div>

      {/* Room List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rooms.length === 0 ? (
          <div className="col-span-2 text-center py-12 bg-gray-900 rounded-lg border-2 border-gray-800">
            <p className="text-gray-500 text-lg">No active rooms. Create one to get started!</p>
          </div>
        ) : (
          rooms.map(room => (
            <div
              key={room.id}
              className="bg-gray-900 border-2 border-gray-700 hover:border-green-500 rounded-lg p-6 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{room.name}</h3>
                  <p className="text-sm text-gray-400">
                    {room.playerCount}/{room.maxPlayers} players
                  </p>
                </div>
                {room.gameStarted && (
                  <span className="px-3 py-1 bg-yellow-600 text-yellow-100 text-xs rounded-full font-bold">
                    IN PROGRESS
                  </span>
                )}
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">Players:</p>
                <div className="flex flex-wrap gap-2">
                  {room.players.map((player, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded"
                    >
                      {player.nickname}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onJoinRoom(room.id)}
                disabled={room.gameStarted || room.playerCount >= room.maxPlayers}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {room.gameStarted ? 'Game Started' : room.playerCount >= room.maxPlayers ? 'Full' : 'Join Room'}
              </button>
            </div>
          ))
        )}
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-gray-900 border-2 border-green-500 rounded-lg p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-green-400 mb-4">Create New Room</h2>

            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="Enter room name..."
              className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 mb-4"
              autoFocus
              maxLength={30}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!roomName.trim() || creating}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold transition-colors disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
