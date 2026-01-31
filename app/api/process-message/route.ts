import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { getArchetypeById } from '@/lib/archetypes';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

// Rate limiting map (in production, use Redis)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 2000; // 2 seconds (increased from 1s)
const MAX_REQUESTS_PER_WINDOW = 2; // 2 requests per window

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(identifier) || [];

  // Remove timestamps outside the window
  const validTimestamps = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW);

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  validTimestamps.push(now);
  rateLimitMap.set(identifier, validTimestamps);
  return true;
}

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { horseIndex, archetypeId, message, nickname, userId } = body;

    // Validate input
    if (typeof horseIndex !== 'number' || horseIndex < 0 || horseIndex > 2) {
      return NextResponse.json(
        { error: 'Invalid horse index' },
        { status: 400 }
      );
    }

    if (!archetypeId || typeof archetypeId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid archetype ID' },
        { status: 400 }
      );
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    if (!nickname || typeof nickname !== 'string') {
      return NextResponse.json(
        { error: 'Nickname is required' },
        { status: 400 }
      );
    }

    // Rate limiting
    const identifier = userId || request.ip || 'unknown';
    if (!checkRateLimit(identifier)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait 1 second between messages.' },
        { status: 429 }
      );
    }

    const archetype = getArchetypeById(archetypeId);
    if (!archetype) {
      return NextResponse.json(
        { error: 'Archetype not found' },
        { status: 404 }
      );
    }

    // Check if Groq API key is configured
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is not configured. AI processing is required.' },
        { status: 500 }
      );
    }

    // Use Groq AI for intelligent message processing with retry
    const aiResponse = await retryWithBackoff(async () => {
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
    }, 5, 500);

    // Validate AI response structure
    const speed_delta = typeof aiResponse.speed_delta === 'number'
      ? Math.max(-25, Math.min(30, aiResponse.speed_delta))
      : 0;

    return NextResponse.json({
      reply: aiResponse.reply || `${archetype.emoji} Koşmaya devam!`,
      speed_delta,
      revealed: aiResponse.revealed || false,
    });

  } catch (error) {
    console.error('Error processing message:', error);
    return NextResponse.json(
      { error: 'Failed to process message with AI', details: String(error) },
      { status: 500 }
    );
  }
}
