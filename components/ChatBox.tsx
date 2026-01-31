'use client';

import { useState, useRef, useEffect } from 'react';
import { HorseColor, getColorClass, getColorName } from '@/lib/gameEngine';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  nickname?: string;
  speed_delta?: number;
  timestamp: number;
}

interface ChatBoxProps {
  horseIndex: number;
  horseColor: HorseColor;
  horseName: string;
  messages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  disabled?: boolean;
  eliminated?: boolean;
}

export default function ChatBox({
  horseIndex,
  horseColor,
  horseName,
  messages,
  onSendMessage,
  disabled,
  eliminated
}: ChatBoxProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending || disabled || eliminated) return;

    setSending(true);
    try {
      await onSendMessage(input.trim());
      setInput('');
    } finally {
      setSending(false);
    }
  };

  const borderColorClass = getColorClass(horseColor, 'border');
  const textColorClass = getColorClass(horseColor, 'text');
  const colorName = getColorName(horseColor);

  return (
    <div className={`flex flex-col h-full bg-gray-900 rounded-lg border-2 ${borderColorClass} relative`}>
      {/* Eliminated overlay */}
      {eliminated && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-10 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <p className="text-4xl mb-2">💀</p>
            <p className="text-2xl font-bold text-red-400">ELIMINATED</p>
            <p className="text-gray-400 text-sm mt-1">This horse is out of the race</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="p-3 border-b-2 border-gray-800">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${getColorClass(horseColor, 'bg')}`} />
          <h2 className={`text-lg font-bold ${textColorClass}`}>
            {colorName} Horse Terminal
          </h2>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {horseName === 'UNKNOWN ??' ? 'Personality hidden...' : horseName}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0 font-mono text-sm">
        {messages.length === 0 ? (
          <div className="text-center text-gray-600 text-xs mt-8">
            &gt; No messages yet. Start chatting!
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="space-y-1">
              {msg.sender === 'user' ? (
                <div>
                  <p className="text-gray-500 text-xs">
                    &gt; [{msg.nickname || 'Anonymous'}]:
                  </p>
                  <p className="text-green-400 ml-2">{msg.text}</p>
                  {msg.speed_delta !== undefined && (
                    <p
                      className={`text-xs ml-2 ${
                        msg.speed_delta > 0
                          ? 'text-green-300'
                          : msg.speed_delta < 0
                          ? 'text-red-300'
                          : 'text-gray-500'
                      }`}
                    >
                      {msg.speed_delta > 0 && '↑'}
                      {msg.speed_delta < 0 && '↓'}
                      {msg.speed_delta === 0 ? '=' : ` ${Math.abs(msg.speed_delta)} km/h`}
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-gray-500 text-xs">
                    &lt; [{horseName}]:
                  </p>
                  <p className="text-purple-400 ml-2">{msg.text}</p>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t-2 border-gray-800">
        <div className="flex gap-2">
          <span className="text-green-400 font-mono">&gt;</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={disabled || sending || eliminated}
            placeholder={
              eliminated
                ? 'Horse eliminated...'
                : sending
                ? 'Sending...'
                : 'Type message...'
            }
            className="flex-1 px-2 py-1 bg-gray-800 text-green-400 font-mono text-sm rounded border border-gray-700 focus:outline-none focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed placeholder-gray-600"
            maxLength={200}
          />
          <button
            type="submit"
            disabled={disabled || sending || !input.trim() || eliminated}
            className={`px-4 py-1 ${getColorClass(horseColor, 'bg')} text-black font-bold text-sm rounded hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed transition-all`}
          >
            {sending ? '...' : 'SEND'}
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-1 font-mono">
          {sending ? 'Processing...' : 'Rate limit: 1 msg/sec'}
        </p>
      </form>
    </div>
  );
}
