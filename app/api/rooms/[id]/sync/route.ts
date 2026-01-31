import { NextRequest, NextResponse } from 'next/server';
import { syncRacerPositions } from '@/lib/eliminationService';

// POST /api/rooms/[id]/sync - Sync racer positions from client
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const roomId = params.id;
    const body = await request.json();
    const { positions } = body;

    if (!Array.isArray(positions)) {
      return NextResponse.json(
        { error: 'Invalid positions data' },
        { status: 400 }
      );
    }

    // Sync positions to server
    syncRacerPositions(roomId, positions);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error syncing positions:', error);
    return NextResponse.json(
      { error: 'Failed to sync positions' },
      { status: 500 }
    );
  }
}
