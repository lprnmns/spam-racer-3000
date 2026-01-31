'use client';

import { useEffect } from 'react';
import { HorseColor, getColorName, getColorHex } from '@/lib/gameEngine';

interface EliminationBannerProps {
  horseColor: HorseColor;
  horseName: string;
  onDismiss: () => void;
}

export default function EliminationBanner({ horseColor, horseName, onDismiss }: EliminationBannerProps) {
  useEffect(() => {
    // Auto-dismiss after 3 seconds
    const timer = setTimeout(() => {
      onDismiss();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  const colorName = getColorName(horseColor);
  const colorHex = getColorHex(horseColor);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-eliminate">
      <div className="relative">
        {/* Pulsing background effect */}
        <div
          className="absolute inset-0 blur-3xl opacity-50 animate-pulse-fast"
          style={{ backgroundColor: colorHex }}
        />

        {/* Main content */}
        <div className="relative bg-gray-900 border-4 rounded-xl p-12 shadow-2xl animate-shake"
          style={{ borderColor: colorHex }}
        >
          {/* Close button */}
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-gray-800 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            ✕
          </button>

          <div className="text-center space-y-6">
            {/* Skull emoji */}
            <div className="text-8xl animate-pulse">💀</div>

            {/* ELIMINATED text */}
            <h1
              className="text-7xl font-black tracking-wider"
              style={{ color: colorHex, textShadow: `0 0 30px ${colorHex}` }}
            >
              ELIMINATED!
            </h1>

            {/* Horse info */}
            <div className="space-y-2">
              <p className="text-4xl font-bold text-white">
                {colorName} Horse
              </p>
              {horseName !== 'UNKNOWN ??' && (
                <p className="text-2xl text-gray-400">
                  ({horseName})
                </p>
              )}
            </div>

            {/* X marks */}
            <div className="flex justify-center gap-4 text-6xl">
              <span className="animate-spin-slow" style={{ color: colorHex }}>❌</span>
              <span className="animate-spin-slow" style={{ color: colorHex, animationDelay: '0.2s' }}>❌</span>
              <span className="animate-spin-slow" style={{ color: colorHex, animationDelay: '0.4s' }}>❌</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
