import { NextRequest, NextResponse } from 'next/server';
import { roomStore, ChatMessageInRoom } from '@/lib/roomStore';
import { roomEventEmitter } from '@/lib/eventEmitter';
import { getArchetypeById } from '@/lib/archetypes';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

// Retry helper function with rate limit handling
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 5,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      console.error(`Attempt ${attempt + 1} failed:`, error.message);
      
      // Check for rate limit error (429)
      const isRateLimit = error.status === 429 || 
                          error.message?.includes('rate') || 
                          error.message?.includes('429') ||
                          error.message?.includes('too many');
      
      if (attempt < maxRetries - 1) {
        // Use longer delay for rate limits
        const delay = isRateLimit 
          ? Math.min(baseDelay * Math.pow(3, attempt), 10000) // Max 10 seconds
          : baseDelay * Math.pow(2, attempt);
        console.log(`Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

// POST /api/rooms/[id]/message - Send chat message
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const roomId = params.id;
    const body = await request.json();
    const { horseIndex, message, playerAddress, nickname } = body;

    // Validate input
    if (typeof horseIndex !== 'number' || horseIndex < 0 || horseIndex > 2) {
      return NextResponse.json(
        { error: 'Invalid horse index' },
        { status: 400 }
      );
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const room = roomStore.getRoom(roomId);

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      );
    }

    const racer = room.racerStates[horseIndex];
    if (!racer) {
      return NextResponse.json(
        { error: 'Horse not found' },
        { status: 404 }
      );
    }

    // Add user message
    const userMessage: ChatMessageInRoom = {
      id: `${Date.now()}-user-${Math.random()}`,
      roomId,
      horseIndex,
      sender: 'user',
      text: message,
      nickname,
      timestamp: Date.now(),
    };

    roomStore.addRoomMessage(userMessage);

    // Emit user message event
    roomEventEmitter.emitRoomEvent({
      type: 'chat_message',
      roomId,
      data: userMessage,
      timestamp: Date.now(),
    });

    // Check if Groq API key is configured
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is not configured. AI processing is required.' },
        { status: 500 }
      );
    }

    const archetype = getArchetypeById(racer.archetypeId);
    if (!archetype) {
      return NextResponse.json(
        { error: 'Archetype not found for this horse' },
        { status: 404 }
      );
    }

    // Process with AI with retry mechanism
    const aiResult = await retryWithBackoff(async () => {
      const completion = await groq.chat.completions.create({
        model: 'meta-llama/llama-4-maverick-17b-128e-instruct',
        messages: [
          {
            role: 'system',
            content: archetype.systemPrompt,
          },
          {
            role: 'user',
            content: message,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
        response_format: { type: 'json_object' },
      });

      const responseText = completion.choices[0]?.message?.content;
      if (!responseText) {
        throw new Error('No response from AI');
      }

      return JSON.parse(responseText);
    }, 3, 500);

    const speed_delta = typeof aiResult.speed_delta === 'number'
      ? Math.max(-25, Math.min(30, aiResult.speed_delta))
      : 0;
    const revealed = aiResult.revealed || false;
    const aiReply = aiResult.reply || 'Koşmaya devam!';

    // Update user message with speed_delta
    userMessage.speed_delta = speed_delta;

    // Add AI response
    const aiMessage: ChatMessageInRoom = {
      id: `${Date.now()}-ai-${Math.random()}`,
      roomId,
      horseIndex,
      sender: 'ai',
      text: aiReply,
      timestamp: Date.now(),
    };

    roomStore.addRoomMessage(aiMessage);

    // Emit AI message event
    roomEventEmitter.emitRoomEvent({
      type: 'chat_message',
      roomId,
      data: aiMessage,
      timestamp: Date.now(),
    });

    // Update game state with speed delta and reveal
    const updatedRacerStates = [...room.racerStates];
    const currentRacer = updatedRacerStates[horseIndex];
    const newSpeed = Math.max(0, Math.min(200, currentRacer.currentSpeed + speed_delta));

    updatedRacerStates[horseIndex] = {
      ...currentRacer,
      currentSpeed: newSpeed,
      revealed: revealed || currentRacer.revealed,
    };

    roomStore.updateRoom(roomId, { racerStates: updatedRacerStates });

    // Emit game state update
    roomEventEmitter.emitRoomEvent({
      type: 'game_state_update',
      roomId,
      data: {
        horseIndex,
        speed_delta,
        revealed,
        newSpeed,
        racerStates: updatedRacerStates,
      },
      timestamp: Date.now(),
    });

    return NextResponse.json({
      success: true,
      speed_delta,
      revealed,
      aiReply,
    });

  } catch (error) {
    console.error('Error processing message:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
