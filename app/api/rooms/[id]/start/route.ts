import { NextRequest, NextResponse } from 'next/server';
import { roomStore } from '@/lib/roomStore';
import { roomEventEmitter } from '@/lib/eventEmitter';
import { pickThreeArchetypes } from '@/lib/archetypes';
import { initializeRacers } from '@/lib/gameEngine';
import { startEliminationTimer } from '@/lib/eliminationService';

const ELIMINATION_INTERVAL = 60000; // 1 minute

// POST /api/rooms/[id]/start - Start the game (host only)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const roomId = params.id;
    const body = await request.json();
    const { hostAddress } = body;

    const room = roomStore.getRoom(roomId);

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      );
    }

    // Verify host
    if (room.hostAddress !== hostAddress) {
      return NextResponse.json(
        { error: 'Only host can start the game' },
        { status: 403 }
      );
    }

    // Check if all players have selected horses
    const allPlayersReady = room.players.every(p => p.horseIndex !== null);
    if (!allPlayersReady) {
      return NextResponse.json(
        { error: 'Not all players have selected horses' },
        { status: 400 }
      );
    }

    // Pick 3 random archetypes
    const archetypeIds = pickThreeArchetypes();

    // Initialize racer states
    const racerStates = initializeRacers(archetypeIds);

    const now = Date.now();

    // Update room
    const updatedRoom = roomStore.updateRoom(roomId, {
      gameStarted: true,
      selectedArchetypes: archetypeIds,
      racerStates,
      raceStartTime: now,
      nextEliminationTime: now + ELIMINATION_INTERVAL, // 1 minute
    });

    if (!updatedRoom) {
      return NextResponse.json(
        { error: 'Failed to update room' },
        { status: 500 }
      );
    }

    // Start elimination timer
    startEliminationTimer(roomId);

    // Emit game started event to all players
    roomEventEmitter.emitRoomEvent({
      type: 'game_started',
      roomId,
      data: {
        room: updatedRoom,
        racerStates,
        archetypeIds,
        nextEliminationTime: now + ELIMINATION_INTERVAL,
      },
      timestamp: now,
    });

    return NextResponse.json({ success: true, room: updatedRoom });
  } catch (error) {
    console.error('Error starting game:', error);
    return NextResponse.json(
      { error: 'Failed to start game' },
      { status: 500 }
    );
  }
}
