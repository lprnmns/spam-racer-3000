'use client';

import { RacerState, formatSpeed, formatPosition, getColorClass, getColorName } from '@/lib/gameEngine';
import { getArchetypeById } from '@/lib/archetypes';

interface RaceTrackProps {
  racerStates: RacerState[];
}

export default function RaceTrack({ racerStates }: RaceTrackProps) {
  return (
    <div className="flex flex-col gap-4 p-6 bg-gray-950 rounded-lg border-2 border-green-500">
      <h2 className="text-3xl font-bold text-green-400 text-center flex items-center justify-center gap-3">
        <span>🏁</span>
        ELIMINATION RACE
        <span>🏁</span>
      </h2>

      <div className="space-y-4">
        {racerStates.map((racer) => {
          const archetype = getArchetypeById(racer.archetypeId);
          const colorName = getColorName(racer.color);
          const textColorClass = getColorClass(racer.color, 'text');
          const bgColorClass = getColorClass(racer.color, 'bg');
          const progress = Math.min((racer.position / 1000) * 100, 100);

          return (
            <div
              key={racer.index}
              className={`relative ${
                racer.eliminated ? 'opacity-40' : ''
              }`}
            >
              {/* Lane container */}
              <div className="relative h-24 bg-gray-900 rounded-lg border-2 overflow-hidden"
                style={{
                  borderColor: racer.eliminated ? '#6b7280' : undefined
                }}
              >
                {/* Track background */}
                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900" />

                {/* Progress fill */}
                {!racer.eliminated && (
                  <div
                    className={`absolute top-0 left-0 bottom-0 ${bgColorClass} opacity-20 transition-all duration-100`}
                    style={{ width: `${progress}%` }}
                  />
                )}

                {/* Finish line */}
                <div className="absolute right-0 top-0 bottom-0 w-2 bg-yellow-400 z-10" />

                {/* Lane markers (dashed lines) */}
                <div className="absolute inset-0 pointer-events-none">
                  <svg className="w-full h-full">
                    <line
                      x1="0" y1="50%"
                      x2="100%" y2="50%"
                      stroke="#4b5563"
                      strokeWidth="1"
                      strokeDasharray="10,10"
                    />
                  </svg>
                </div>

                {/* Horse emoji */}
                <div
                  className={`absolute top-1/2 -translate-y-1/2 text-4xl transition-all duration-100 ${
                    racer.eliminated ? 'grayscale' : ''
                  }`}
                  style={{ left: `${Math.min(progress, 95)}%` }}
                >
                  {racer.eliminated ? '💀' : archetype?.emoji || '🐴'}
                </div>

                {/* Speed indicator */}
                <div className="absolute top-2 left-3 text-sm font-mono">
                  <span className={racer.eliminated ? 'text-gray-600' : textColorClass}>
                    {formatSpeed(racer.currentSpeed)}
                  </span>
                </div>

                {/* Position indicator */}
                <div className="absolute bottom-2 left-3 text-xs font-mono text-gray-500">
                  {formatPosition(racer.position)} / 1000m
                </div>

                {/* Horse label */}
                <div className="absolute top-2 right-3 flex items-center gap-2">
                  {racer.eliminated && (
                    <span className="text-2xl text-red-500 animate-pulse">❌</span>
                  )}
                  <div className="text-right">
                    <p className={`font-bold text-sm ${textColorClass}`}>
                      {colorName} Horse
                    </p>
                    <p className="text-xs text-gray-400">
                      {racer.revealed && archetype
                        ? archetype.name
                        : 'UNKNOWN ??'}
                    </p>
                  </div>
                </div>

                {/* Eliminated overlay */}
                {racer.eliminated && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                    <span className="text-4xl text-red-500 font-black rotate-12">
                      ELIMINATED
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center text-sm text-gray-500 border-t border-gray-800 pt-4">
        <p>Every 30 seconds, the last-place horse is eliminated</p>
        <p className="text-green-400">Last horse standing wins! 🏆</p>
      </div>
    </div>
  );
}
