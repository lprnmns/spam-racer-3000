import { NextRequest, NextResponse } from 'next/server';
import { roomStore } from '@/lib/roomStore';

// POST /api/rooms/join - Join a room
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, playerAddress, playerNickname } = body;

    if (!roomId || typeof roomId !== 'string') {
      return NextResponse.json(
        { error: 'Room ID is required' },
        { status: 400 }
      );
    }

    if (!playerAddress || typeof playerAddress !== 'string') {
      return NextResponse.json(
        { error: 'Player address is required' },
        { status: 400 }
      );
    }

    if (!playerNickname || typeof playerNickname !== 'string') {
      return NextResponse.json(
        { error: 'Player nickname is required' },
        { status: 400 }
      );
    }

    const room = roomStore.joinRoom(roomId, playerAddress, playerNickname);

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found, full, or game already started' },
        { status: 404 }
      );
    }

    return NextResponse.json({ room });
  } catch (error) {
    console.error('Error joining room:', error);
    return NextResponse.json(
      { error: 'Failed to join room' },
      { status: 500 }
    );
  }
}
