import { RacerState } from './gameEngine';

export interface Player {
  address: string;
  nickname: string;
  horseIndex: number | null;
  joinedAt: number;
}

export interface Room {
  id: string;
  name: string;
  hostAddress: string;
  players: Player[];
  maxPlayers: number;
  gameStarted: boolean;
  gameFinished: boolean;
  selectedArchetypes: string[];
  racerStates: RacerState[];
  winner: number | null;
  eliminatedHorses: number[];
  nextEliminationTime: number;
  raceStartTime: number;
  createdAt: number;
}

export interface ChatMessageInRoom {
  id: string;
  roomId: string;
  horseIndex: number;
  sender: 'user' | 'ai';
  text: string;
  nickname?: string;
  speed_delta?: number;
  timestamp: number;
}

// In-memory store (use Redis in production)
class RoomStore {
  private rooms: Map<string, Room> = new Map();
  private roomMessages: Map<string, ChatMessageInRoom[]> = new Map();

  createRoom(name: string, hostAddress: string, hostNickname: string): Room {
    const roomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const room: Room = {
      id: roomId,
      name,
      hostAddress,
      players: [
        {
          address: hostAddress,
          nickname: hostNickname,
          horseIndex: null,
          joinedAt: Date.now(),
        },
      ],
      maxPlayers: 10,
      gameStarted: false,
      gameFinished: false,
      selectedArchetypes: [],
      racerStates: [],
      winner: null,
      eliminatedHorses: [],
      nextEliminationTime: 0,
      raceStartTime: 0,
      createdAt: Date.now(),
    };

    this.rooms.set(roomId, room);
    this.roomMessages.set(roomId, []);

    return room;
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getAllRooms(): Room[] {
    return Array.from(this.rooms.values())
      .filter(room => !room.gameFinished)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  joinRoom(roomId: string, playerAddress: string, playerNickname: string): Room | null {
    const room = this.rooms.get(roomId);

    if (!room) return null;
    if (room.gameStarted) return null;
    if (room.players.length >= room.maxPlayers) return null;
    if (room.players.some(p => p.address === playerAddress)) return room; // Already in room

    room.players.push({
      address: playerAddress,
      nickname: playerNickname,
      horseIndex: null,
      joinedAt: Date.now(),
    });

    return room;
  }

  leaveRoom(roomId: string, playerAddress: string): boolean {
    const room = this.rooms.get(roomId);

    if (!room) return false;

    room.players = room.players.filter(p => p.address !== playerAddress);

    // Delete room if empty
    if (room.players.length === 0) {
      this.rooms.delete(roomId);
      this.roomMessages.delete(roomId);
    }

    return true;
  }

  updateRoom(roomId: string, updates: Partial<Room>): Room | null {
    const room = this.rooms.get(roomId);

    if (!room) return null;

    Object.assign(room, updates);

    return room;
  }

  playerSelectHorse(roomId: string, playerAddress: string, horseIndex: number): boolean {
    const room = this.rooms.get(roomId);

    if (!room) return false;

    const player = room.players.find(p => p.address === playerAddress);
    if (!player) return false;

    player.horseIndex = horseIndex;

    return true;
  }

  getRoomMessages(roomId: string): ChatMessageInRoom[] {
    return this.roomMessages.get(roomId) || [];
  }

  addRoomMessage(message: ChatMessageInRoom): void {
    const messages = this.roomMessages.get(message.roomId) || [];
    messages.push(message);
    this.roomMessages.set(message.roomId, messages);
  }

  deleteRoom(roomId: string): boolean {
    const deleted = this.rooms.delete(roomId);
    this.roomMessages.delete(roomId);
    return deleted;
  }
}

// Singleton instance - preserve across HMR in development
declare global {
  var roomStore: RoomStore | undefined;
}

export const roomStore = global.roomStore || new RoomStore();

if (process.env.NODE_ENV === 'development') {
  global.roomStore = roomStore;
}
