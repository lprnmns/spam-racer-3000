import { NextRequest } from 'next/server';
import { roomEventEmitter, RoomEvent } from '@/lib/eventEmitter';

// GET /api/rooms/[id]/events - Server-Sent Events endpoint
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const roomId = params.id;

  const encoder = new TextEncoder();

  const customReadable = new ReadableStream({
    start(controller) {
      const listener = (event: RoomEvent) => {
        const data = `data: ${JSON.stringify(event)}\n\n`;
        controller.enqueue(encoder.encode(data));
      };

      // Subscribe to room events
      roomEventEmitter.subscribeToRoom(roomId, listener);

      // Send initial ping
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected', roomId, timestamp: Date.now() })}\n\n`));

      // Cleanup on client disconnect
      request.signal.addEventListener('abort', () => {
        roomEventEmitter.unsubscribeFromRoom(roomId, listener);
        controller.close();
      });
    },
  });

  return new Response(customReadable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
