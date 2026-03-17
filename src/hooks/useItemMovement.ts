import { useCallback, useEffect, useRef } from 'react';
import type { GameItem } from '../types';

// Timing per level (all in ms)
// Level 1: short pauses, long slow glides (always drifting)
// Level 10: short pauses, fast glides
function getTimings(level: number) {
  const t = (level - 1) / 9; // 0..1
  return {
    waitMin: Math.round(800 - t * 400),   //  800 → 400
    waitMax: Math.round(1500 - t * 700),   // 1500 → 800
    moveDuration: Math.round(4500 - t * 4000), // 4500 → 500
  };
}

function randomInRange(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function randomPos(areaWidth: number, areaHeight: number) {
  return {
    x: Math.random() * Math.max(0, areaWidth - 40),
    y: Math.random() * Math.max(0, areaHeight - 40),
  };
}

// Smooth ease-in-out (cubic, sigmoid-like)
function easeInOut(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface MoveTarget {
  fromX: number; fromY: number;
  toX: number; toY: number;
}

interface AnimationState {
  phase: 'waiting' | 'moving';
  phaseStart: number;
  waitDuration: number;
  moveDuration: number;
  targets: Map<string, MoveTarget>;
}

/**
 * Animates items via requestAnimationFrame, writing directly to DOM elements
 * for smooth 60fps movement. Only commits final positions to React state
 * when the move completes, keeping the timer fully independent of React renders.
 */
export function useItemMovement(
  items: GameItem[],
  level: number,
  paused: boolean,
  stopped: boolean,
  areaWidth: number,
  areaHeight: number,
  elementRefs: React.RefObject<Map<string, HTMLDivElement>>,
  onCommitPositions: (positions: Map<string, { x: number; y: number }>) => void,
) {
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const commitRef = useRef(onCommitPositions);
  commitRef.current = onCommitPositions;

  const levelRef = useRef(level);
  levelRef.current = level;

  const areaRef = useRef({ w: areaWidth, h: areaHeight });
  areaRef.current = { w: areaWidth, h: areaHeight };

  const animRef = useRef<AnimationState | null>(null);
  const rafRef = useRef<number>(0);

  // Called by game logic when an item is clicked/repositioned,
  // so the animation stops overwriting its DOM position.
  const removeFromAnimation = useCallback((itemId: string) => {
    animRef.current?.targets.delete(itemId);
  }, []);

  const tick = useCallback((now: number) => {
    const anim = animRef.current;
    if (!anim) return;

    const elapsed = now - anim.phaseStart;

    if (anim.phase === 'waiting') {
      if (elapsed >= anim.waitDuration) {
        // Start a new move: snapshot current DOM positions as "from", pick random "to"
        const currentItems = itemsRef.current;
        const { w, h } = areaRef.current;
        const targets = new Map<string, MoveTarget>();
        for (const item of currentItems) {
          const dest = randomPos(w, h);
          targets.set(item.id, { fromX: item.x, fromY: item.y, toX: dest.x, toY: dest.y });
        }
        const timings = getTimings(levelRef.current);
        anim.phase = 'moving';
        anim.phaseStart = now;
        anim.moveDuration = timings.moveDuration;
        anim.targets = targets;
      }
    } else if (anim.phase === 'moving') {
      const progress = Math.min(1, elapsed / anim.moveDuration);
      const easedProgress = easeInOut(progress);

      // Write directly to DOM elements for smooth animation
      const refs = elementRefs.current;
      if (refs) {
        for (const [id, t] of anim.targets) {
          const el = refs.get(id);
          if (el) {
            const x = t.fromX + (t.toX - t.fromX) * easedProgress;
            const y = t.fromY + (t.toY - t.fromY) * easedProgress;
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
          }
        }
      }

      if (progress >= 1) {
        // Commit final positions to React state
        const finalPositions = new Map<string, { x: number; y: number }>();
        for (const [id, t] of anim.targets) {
          finalPositions.set(id, { x: t.toX, y: t.toY });
        }
        commitRef.current(finalPositions);

        // Start waiting again
        const timings = getTimings(levelRef.current);
        anim.phase = 'waiting';
        anim.phaseStart = now;
        anim.waitDuration = randomInRange(timings.waitMin, timings.waitMax);
        anim.targets = new Map();
      }
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [elementRefs]);

  useEffect(() => {
    if (paused || stopped) {
      cancelAnimationFrame(rafRef.current);
      animRef.current = null;
      return;
    }

    const timings = getTimings(level);
    animRef.current = {
      phase: 'waiting',
      phaseStart: performance.now(),
      waitDuration: randomInRange(timings.waitMin, timings.waitMax),
      moveDuration: timings.moveDuration,
      targets: new Map(),
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      animRef.current = null;
    };
  }, [level, paused, stopped, tick]);

  return { removeFromAnimation };
}
