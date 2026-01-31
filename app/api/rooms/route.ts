import { NextRequest, NextResponse } from 'next/server';
import { roomStore } from '@/lib/roomStore';

// GET /api/rooms - List all active rooms
export async function GET() {
  try {
    const rooms = roomStore.getAllRooms();

    // Return sanitized room list (without full state)
    const roomList = rooms.map(room => ({
      id: room.id,
      name: room.name,
      playerCount: room.players.length,
      maxPlayers: room.maxPlayers,
      gameStarted: room.gameStarted,
      gameFinished: room.gameFinished,
      createdAt: room.createdAt,
      players: room.players.map(p => ({
        nickname: p.nickname,
        horseIndex: p.horseIndex,
      })),
    }));

    return NextResponse.json({ rooms: roomList });
  } catch (error) {
    console.error('Error listing rooms:', error);
    return NextResponse.json(
      { error: 'Failed to list rooms' },
      { status: 500 }
    );
  }
}

// POST /api/rooms - Create a new room
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, hostAddress, hostNickname } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Room name is required' },
        { status: 400 }
      );
    }

    if (!hostAddress || typeof hostAddress !== 'string') {
      return NextResponse.json(
        { error: 'Host address is required' },
        { status: 400 }
      );
    }

    if (!hostNickname || typeof hostNickname !== 'string') {
      return NextResponse.json(
        { error: 'Host nickname is required' },
        { status: 400 }
      );
    }

    const room = roomStore.createRoom(name.trim(), hostAddress, hostNickname);

    return NextResponse.json({ room });
  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json(
      { error: 'Failed to create room' },
      { status: 500 }
    );
  }
}
