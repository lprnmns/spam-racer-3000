export type HorseColor = 'red' | 'blue' | 'yellow';

export interface RacerState {
  index: number;
  color: HorseColor;
  archetypeId: string;
  revealed: boolean;
  position: number; // 0 to 1000 (meters)
  currentSpeed: number; // km/h
  eliminated: boolean;
  eliminatedAt: number | null; // timestamp
}

export interface GameConfig {
  BASE_SPEED: number;
  MIN_SPEED: number;
  MAX_SPEED: number;
  FINISH_LINE: number;
  ELIMINATION_INTERVAL: number; // milliseconds
  UPDATE_INTERVAL: number; // milliseconds
  INITIAL_ENTRY_FEE: string; // in MON
}

export const GAME_CONFIG: GameConfig = {
  BASE_SPEED: 50, // km/h
  MIN_SPEED: 0,
  MAX_SPEED: 200,
  FINISH_LINE: 1000, // meters (not used for elimination mode, kept for reference)
  ELIMINATION_INTERVAL: 30000, // 30 seconds
  UPDATE_INTERVAL: 100, // 100ms
  INITIAL_ENTRY_FEE: '5'
};

export const HORSE_COLORS: HorseColor[] = ['red', 'blue', 'yellow'];

/**
 * Initialize racer states
 */
export function initializeRacers(archetypeIds: string[]): RacerState[] {
  if (archetypeIds.length !== 3) {
    throw new Error('Must provide exactly 3 archetype IDs');
  }

  return HORSE_COLORS.map((color, index) => ({
    index,
    color,
    archetypeId: archetypeIds[index],
    revealed: false,
    position: 0,
    currentSpeed: GAME_CONFIG.BASE_SPEED,
    eliminated: false,
    eliminatedAt: null
  }));
}

/**
 * Apply speed delta to a racer (cumulative)
 * @param racer The racer to modify
 * @param delta Speed change (-25 to +30)
 * @returns Updated racer
 */
export function applySpeedDelta(racer: RacerState, delta: number): RacerState {
  const newSpeed = Math.max(
    GAME_CONFIG.MIN_SPEED,
    Math.min(GAME_CONFIG.MAX_SPEED, racer.currentSpeed + delta)
  );

  return {
    ...racer,
    currentSpeed: newSpeed
  };
}

/**
 * Reveal a horse's archetype
 */
export function revealHorse(racer: RacerState): RacerState {
  return {
    ...racer,
    revealed: true
  };
}

/**
 * Update racer position based on current speed
 * @param racer The racer to update
 * @param deltaTime Time elapsed in milliseconds
 * @returns Updated racer
 */
export function updatePosition(racer: RacerState, deltaTime: number): RacerState {
  if (racer.eliminated) return racer;

  // Convert km/h to m/ms: speed(km/h) * 1000(m/km) / 3600(s/h) / 1000(ms/s)
  const speedInMetersPerMs = (racer.currentSpeed * 1000) / 3600 / 1000;
  const distanceTraveled = speedInMetersPerMs * deltaTime;

  return {
    ...racer,
    position: racer.position + distanceTraveled
  };
}

/**
 * Check if elimination should occur
 * Returns the index of the last-place horse (if any)
 */
export function checkElimination(racers: RacerState[]): number | null {
  const activeRacers = racers.filter(r => !r.eliminated);

  if (activeRacers.length <= 1) {
    return null; // Can't eliminate if only 1 or 0 left
  }

  // Find the racer with the lowest position
  let lastPlace = activeRacers[0];
  for (const racer of activeRacers) {
    if (racer.position < lastPlace.position) {
      lastPlace = racer;
    }
  }

  return lastPlace.index;
}

/**
 * Eliminate a racer
 */
export function eliminateRacer(racer: RacerState): RacerState {
  return {
    ...racer,
    eliminated: true,
    eliminatedAt: Date.now(),
    currentSpeed: 0
  };
}

/**
 * Check if there's a winner (only 1 horse left)
 */
export function checkWinner(racers: RacerState[]): number | null {
  const activeRacers = racers.filter(r => !r.eliminated);

  if (activeRacers.length === 1) {
    return activeRacers[0].index;
  }

  return null;
}

/**
 * Get game status
 */
export function getGameStatus(racers: RacerState[]): {
  isActive: boolean;
  isFinished: boolean;
  winner: number | null;
  activeCount: number;
  eliminatedCount: number;
} {
  const activeRacers = racers.filter(r => !r.eliminated);
  const winner = checkWinner(racers);

  return {
    isActive: activeRacers.length > 1,
    isFinished: activeRacers.length === 1,
    winner,
    activeCount: activeRacers.length,
    eliminatedCount: racers.length - activeRacers.length
  };
}

/**
 * Get racer by index
 */
export function getRacerByIndex(racers: RacerState[], index: number): RacerState | undefined {
  return racers[index];
}

/**
 * Format speed for display
 */
export function formatSpeed(speed: number): string {
  return `${Math.round(speed)} km/h`;
}

/**
 * Format position for display
 */
export function formatPosition(position: number): string {
  return `${Math.round(position)}m`;
}

/**
 * Get color class for Tailwind
 */
export function getColorClass(color: HorseColor, type: 'bg' | 'text' | 'border' = 'bg'): string {
  const colorMap = {
    red: {
      bg: 'bg-horseRed',
      text: 'text-horseRed',
      border: 'border-horseRed'
    },
    blue: {
      bg: 'bg-horseBlue',
      text: 'text-horseBlue',
      border: 'border-horseBlue'
    },
    yellow: {
      bg: 'bg-horseYellow',
      text: 'text-horseYellow',
      border: 'border-horseYellow'
    }
  };

  return colorMap[color][type];
}

/**
 * Get color hex value
 */
export function getColorHex(color: HorseColor): string {
  const colorMap = {
    red: '#ef4444',
    blue: '#3b82f6',
    yellow: '#eab308'
  };

  return colorMap[color];
}

/**
 * Get color display name
 */
export function getColorName(color: HorseColor): string {
  const colorMap = {
    red: 'Red',
    blue: 'Blue',
    yellow: 'Yellow'
  };

  return colorMap[color];
}
