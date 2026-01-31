import { roomStore } from './roomStore';
import { roomEventEmitter } from './eventEmitter';
import { RacerState } from './gameEngine';

// Store active timers for each room
const eliminationTimers: Map<string, NodeJS.Timeout> = new Map();

const ELIMINATION_INTERVAL = 60000; // 1 minute

/**
 * Start the elimination timer for a room
 */
export function startEliminationTimer(roomId: string): void {
  // Clear any existing timer
  stopEliminationTimer(roomId);

  console.log(`[Elimination] Starting timer for room ${roomId}`);

  const timer = setInterval(() => {
    checkAndEliminate(roomId);
  }, ELIMINATION_INTERVAL);

  eliminationTimers.set(roomId, timer);

  // Also set a timeout for the first elimination
  setTimeout(() => {
    checkAndEliminate(roomId);
  }, ELIMINATION_INTERVAL);
}

/**
 * Stop the elimination timer for a room
 */
export function stopEliminationTimer(roomId: string): void {
  const timer = eliminationTimers.get(roomId);
  if (timer) {
    clearInterval(timer);
    eliminationTimers.delete(roomId);
    console.log(`[Elimination] Stopped timer for room ${roomId}`);
  }
}

/**
 * Check and eliminate the last place horse
 */
function checkAndEliminate(roomId: string): void {
  const room = roomStore.getRoom(roomId);

  if (!room) {
    console.log(`[Elimination] Room ${roomId} not found, stopping timer`);
    stopEliminationTimer(roomId);
    return;
  }

  if (!room.gameStarted || room.gameFinished) {
    console.log(`[Elimination] Game not active in room ${roomId}`);
    stopEliminationTimer(roomId);
    return;
  }

  // Get active (non-eliminated) racers
  const activeRacers = room.racerStates.filter(r => !r.eliminated);

  if (activeRacers.length <= 1) {
    // Game should end - only one horse left
    if (activeRacers.length === 1) {
      endGame(roomId, activeRacers[0].index);
    }
    stopEliminationTimer(roomId);
    return;
  }

  // Find the horse with the lowest position
  let lastPlace = activeRacers[0];
  for (const racer of activeRacers) {
    if (racer.position < lastPlace.position) {
      lastPlace = racer;
    }
  }

  console.log(`[Elimination] Eliminating horse ${lastPlace.index} (position: ${lastPlace.position.toFixed(2)}m) in room ${roomId}`);

  // Eliminate the last place horse
  const updatedRacerStates: RacerState[] = room.racerStates.map(r => {
    if (r.index === lastPlace.index) {
      return {
        ...r,
        eliminated: true,
        eliminatedAt: Date.now(),
        currentSpeed: 0,
      };
    }
    return r;
  });

  // Update room state
  const updatedEliminatedHorses = [...room.eliminatedHorses, lastPlace.index];
  roomStore.updateRoom(roomId, {
    racerStates: updatedRacerStates,
    eliminatedHorses: updatedEliminatedHorses,
    nextEliminationTime: Date.now() + ELIMINATION_INTERVAL,
  });

  // Emit elimination event
  roomEventEmitter.emitRoomEvent({
    type: 'horse_eliminated',
    roomId,
    data: {
      horseIndex: lastPlace.index,
      position: lastPlace.position,
      racerStates: updatedRacerStates,
    },
    timestamp: Date.now(),
  });

  // Check if only one horse remains after elimination
  const remainingActiveRacers = updatedRacerStates.filter(r => !r.eliminated);
  if (remainingActiveRacers.length === 1) {
    // Delay the win announcement slightly
    setTimeout(() => {
      endGame(roomId, remainingActiveRacers[0].index);
    }, 2000);
  }
}

/**
 * End the game with a winner
 */
function endGame(roomId: string, winnerIndex: number): void {
  const room = roomStore.getRoom(roomId);

  if (!room || room.gameFinished) return;

  console.log(`[Elimination] Game ended in room ${roomId}, winner: horse ${winnerIndex}`);

  // Update room state
  roomStore.updateRoom(roomId, {
    gameFinished: true,
    winner: winnerIndex,
  });

  // Stop the timer
  stopEliminationTimer(roomId);

  // Emit game finished event
  roomEventEmitter.emitRoomEvent({
    type: 'game_finished',
    roomId,
    data: {
      winner: winnerIndex,
    },
    timestamp: Date.now(),
  });
}

/**
 * Update racer positions (called periodically from client sync)
 */
export function syncRacerPositions(roomId: string, positions: { index: number; position: number }[]): void {
  const room = roomStore.getRoom(roomId);

  if (!room || !room.gameStarted || room.gameFinished) return;

  const updatedRacerStates = room.racerStates.map(r => {
    const posUpdate = positions.find(p => p.index === r.index);
    if (posUpdate && !r.eliminated) {
      return { ...r, position: posUpdate.position };
    }
    return r;
  });

  roomStore.updateRoom(roomId, { racerStates: updatedRacerStates });
}
