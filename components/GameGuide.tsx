'use client';

import { ARCHETYPES } from '@/lib/archetypes';

interface GameGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GameGuide({ isOpen, onClose }: GameGuideProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-gray-900 border-2 border-purple-500 rounded-lg p-8 max-w-5xl w-full shadow-2xl shadow-purple-500/20 my-8">
        <h2 className="text-4xl font-bold text-purple-400 mb-2 text-center">
          Horse Personalities Guide
        </h2>
        <p className="text-gray-300 mb-8 text-center text-lg">
          Each horse has a hidden personality. Try to guess which horse is which!
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {ARCHETYPES.map((archetype) => (
            <div
              key={archetype.id}
              className="bg-gray-800 border-2 border-gray-700 rounded-lg p-6 hover:border-purple-500 transition-all hover:shadow-lg hover:shadow-purple-500/20"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-5xl">{archetype.emoji}</span>
                <h3 className="text-2xl font-bold text-purple-300">
                  {archetype.name}
                </h3>
              </div>

              <p className="text-gray-400 text-sm mb-4 italic">
                {archetype.description}
              </p>

              <div className="space-y-3">
                <div>
                  <h4 className="text-green-400 font-semibold mb-2 text-sm flex items-center gap-2">
                    <span>❤️</span> LOVES
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {archetype.loves.slice(0, 5).map((word, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-green-900/30 border border-green-700 rounded text-green-300 text-xs"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-red-400 font-semibold mb-2 text-sm flex items-center gap-2">
                    <span>💔</span> HATES
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {archetype.hates.slice(0, 5).map((word, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-red-900/30 border border-red-700 rounded text-red-300 text-xs"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t-2 border-gray-700 pt-6">
          <div className="bg-purple-900/20 border border-purple-700 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-bold text-purple-300 mb-2">How to Play:</h3>
            <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
              <li>Three horses will compete, each with one of these personalities</li>
              <li>Bet on a horse by color (Red, Blue, or Yellow)</li>
              <li>Chat with horses to boost or sabotage them</li>
              <li>Every 30 seconds, the last-place horse is eliminated</li>
              <li>The last horse standing wins!</li>
              <li>Winners split the prize pool</li>
            </ul>
          </div>

          <button
            onClick={onClose}
            className="w-full px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-lg transition-colors shadow-lg shadow-purple-500/30"
          >
            Got it! Let&apos;s Race!
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
