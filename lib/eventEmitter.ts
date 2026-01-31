import { EventEmitter } from 'events';

export interface RoomEvent {
  type: 'player_joined' | 'player_left' | 'chat_message' | 'game_started' | 'game_state_update' | 'horse_eliminated' | 'game_finished';
  roomId: string;
  data: any;
  timestamp: number;
}

class RoomEventEmitter extends EventEmitter {
  emitRoomEvent(event: RoomEvent) {
    this.emit(`room:${event.roomId}`, event);
    this.emit('global', event);
  }

  subscribeToRoom(roomId: string, listener: (event: RoomEvent) => void) {
    this.on(`room:${roomId}`, listener);
  }

  unsubscribeFromRoom(roomId: string, listener: (event: RoomEvent) => void) {
    this.off(`room:${roomId}`, listener);
  }
}

// Singleton instance
export const roomEventEmitter = new RoomEventEmitter();
