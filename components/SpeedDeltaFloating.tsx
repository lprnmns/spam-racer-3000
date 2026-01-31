'use client';

import { useEffect, useState } from 'react';

interface SpeedDeltaFloatingProps {
  delta: number;
  horseIndex: number;
}

export default function SpeedDeltaFloating({ delta, horseIndex }: SpeedDeltaFloatingProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2000); // Disappear after 2 seconds

    return () => clearTimeout(timer);
  }, []);

  if (!visible || delta === 0) return null;

  const isPositive = delta > 0;
  const color = isPositive ? 'text-green-400' : 'text-red-400';
  const sign = isPositive ? '+' : '';

  return (
    <div
      className={`absolute z-10 ${color} font-black text-3xl animate-pulse pointer-events-none`}
      style={{
        top: `${horseIndex * 33.33}%`,
        left: '50%',
        transform: 'translate(-50%, -100%)',
        textShadow: '0 0 10px rgba(0,0,0,0.8), 0 0 20px currentColor',
        animation: 'floatUp 2s ease-out forwards',
      }}
    >
      {sign}{delta} km/h
    </div>
  );
}
