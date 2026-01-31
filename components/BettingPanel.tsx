'use client';

import { HORSE_COLORS, getColorClass, getColorName, HorseColor } from '@/lib/gameEngine';
import { useAccount } from 'wagmi';

interface BettingPanelProps {
  onBet: (horseIndex: number) => Promise<void>;
  selectedHorseIndex: number | null;
  disabled?: boolean;
  totalPot: bigint;
  horseBetCounts: [number, number, number];
}

export default function BettingPanel({
  onBet,
  selectedHorseIndex,
  disabled,
  totalPot,
  horseBetCounts,
}: BettingPanelProps) {
  const { isConnected } = useAccount();

  const formatMON = (wei: bigint) => {
    const mon = Number(wei) / 1e18;
    return mon.toFixed(2);
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-gray-950 rounded-lg border-2 border-purple-500">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-purple-400 mb-2">🎰 Place Your Bet</h2>
        <div className="text-sm text-gray-400">
          <p>Entry Fee: <span className="text-white font-bold">5 MON</span></p>
          <p className="mt-1">
            Total Pot: <span className="text-yellow-400 font-bold">{formatMON(totalPot)} MON</span>
          </p>
        </div>
      </div>

      {/* Mystery warning */}
      <div className="bg-purple-900/20 border border-purple-700 rounded-lg p-3 text-center">
        <p className="text-sm text-purple-300">
          ❓ Horse personalities are HIDDEN! Choose wisely... ❓
        </p>
      </div>

      {/* Horse Cards */}
      <div className="space-y-4">
        {HORSE_COLORS.map((color, index) => {
          const isSelected = selectedHorseIndex === index;
          const betCount = horseBetCounts[index];
          const colorName = getColorName(color);
          const bgColorClass = getColorClass(color, 'bg');
          const textColorClass = getColorClass(color, 'text');
          const borderColorClass = getColorClass(color, 'border');

          return (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 transition-all ${
                isSelected
                  ? `${borderColorClass} bg-gray-800`
                  : 'border-gray-700 bg-gray-900/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {/* Color circle */}
                  <div className={`w-8 h-8 rounded-full ${bgColorClass} border-2 border-white/50`} />

                  <div>
                    <h3 className={`font-bold text-lg ${textColorClass}`}>
                      {colorName} Horse
                    </h3>
                    <p className="text-xs text-gray-500">UNKNOWN ??</p>
                  </div>
                </div>

                {isSelected && (
                  <span className="text-xs bg-green-600 text-white px-3 py-1 rounded font-bold">
                    YOUR BET
                  </span>
                )}
              </div>

              {/* Hidden personality message */}
              <div className="mb-3 bg-gray-800/50 rounded p-2">
                <p className="text-xs text-gray-500 text-center">
                  🎭 Personality will be revealed during the race
                </p>
              </div>

              {/* Bet Info */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  {betCount} {betCount === 1 ? 'bet' : 'bets'} placed
                </div>

                <button
                  onClick={() => onBet(index)}
                  disabled={disabled || !isConnected || selectedHorseIndex !== null}
                  className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${
                    isSelected
                      ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                      : disabled || !isConnected || selectedHorseIndex !== null
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : `${bgColorClass} text-white hover:opacity-80 shadow-lg`
                  }`}
                >
                  {isSelected ? 'Selected ✓' : selectedHorseIndex !== null ? 'Bet Placed' : 'Bet 5 MON'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info */}
      {!isConnected && (
        <div className="text-center text-sm text-yellow-400 bg-yellow-400/10 p-3 rounded-lg border border-yellow-600">
          ⚠️ Connect your wallet to place a bet!
        </div>
      )}

      {selectedHorseIndex !== null && (
        <div className="text-center text-sm text-green-400 bg-green-400/10 p-3 rounded-lg border border-green-600">
          ✅ Bet placed! Wait for the race to start, then chat with horses to influence the race! 💬
        </div>
      )}
    </div>
  );
}
