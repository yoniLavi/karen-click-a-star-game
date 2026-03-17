import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type GameItem,
  type GameState,
  LEVEL_START_POINTS,
  MAX_LEVEL,
  POINTS_TO_LEVEL_UP,
  POOP_PENALTY,
} from '../types';
import { useItemMovement } from './useItemMovement';

let nextId = 0;
function createItem(type: GameItem['type'], areaWidth: number, areaHeight: number): GameItem {
  return {
    id: `${type}-${nextId++}`,
    type,
    x: Math.random() * Math.max(0, areaWidth - 40),
    y: Math.random() * Math.max(0, areaHeight - 40),
  };
}

function randomizePosition(item: GameItem, areaWidth: number, areaHeight: number): GameItem {
  return {
    ...item,
    x: Math.random() * Math.max(0, areaWidth - 40),
    y: Math.random() * Math.max(0, areaHeight - 40),
  };
}

const NUM_COINS = 12;

function buildInitialItems(areaWidth: number, areaHeight: number): GameItem[] {
  return [
    createItem('star', areaWidth, areaHeight),
    ...Array.from({ length: NUM_COINS }, () => createItem('coin', areaWidth, areaHeight)),
  ];
}

const initialState: GameState = {
  score: LEVEL_START_POINTS,
  level: 1,
  levelScore: LEVEL_START_POINTS,
  coinsCollected: 0,
  items: [],
  message: '',
  gameOver: false,
  gameWon: false,
  paused: false,
  shielded: false,
};

export function useGameState(areaWidth: number, areaHeight: number) {
  const [state, setState] = useState<GameState>(() => ({
    ...initialState,
    items: buildInitialItems(areaWidth, areaHeight),
  }));

  const popSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    popSoundRef.current = new Audio('https://actions.google.com/sounds/v1/cartoon/pop.ogg');
  }, []);

  const playPop = useCallback(() => {
    const sound = popSoundRef.current;
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }
  }, []);

  // DOM refs for direct animation (bypasses React re-renders during movement)
  const elementRefsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  // Commit final positions to React state only when a move completes
  const commitPositions = useCallback((positions: Map<string, { x: number; y: number }>) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(i => {
        const pos = positions.get(i.id);
        return pos ? { ...i, x: pos.x, y: pos.y } : i;
      }),
    }));
  }, []);

  const { removeFromAnimation } = useItemMovement(
    state.items,
    state.level,
    state.paused,
    state.gameOver || state.gameWon,
    areaWidth,
    areaHeight,
    elementRefsRef,
    commitPositions,
  );

  // Clear messages after a delay
  useEffect(() => {
    if (!state.message) return;
    const timer = setTimeout(() => {
      setState(prev => ({ ...prev, message: '' }));
    }, 1500);
    return () => clearTimeout(timer);
  }, [state.message]);

  const advanceLevel = useCallback((prev: GameState): GameState => {
    if (prev.level >= MAX_LEVEL) {
      return {
        ...prev,
        message: '🏆 You Win! Amazing! 🏆',
        gameWon: true,
      };
    }

    const newLevel = prev.level + 1;
    const newPoops: GameItem[] = Array.from({ length: 2 }, () =>
      createItem('poop', areaWidth, areaHeight)
    );

    return {
      ...prev,
      level: newLevel,
      levelScore: LEVEL_START_POINTS,
      score: Math.max(prev.score, LEVEL_START_POINTS),
      message: '🎉 Level Up! 🎉',
      items: [...prev.items, ...newPoops].map(item =>
        randomizePosition(item, areaWidth, areaHeight)
      ),
    };
  }, [areaWidth, areaHeight]);

  const clickItem = useCallback((itemId: string) => {
    // Stop the animation from overwriting this item's DOM position
    removeFromAnimation(itemId);

    setState(prev => {
      if (prev.gameOver || prev.gameWon) return prev;

      const item = prev.items.find(i => i.id === itemId);
      if (!item) return prev;

      playPop();

      if (item.type === 'star') {
        const newScore = prev.score + 1;
        const newLevelScore = prev.levelScore + 1;
        const updated = {
          ...prev,
          score: newScore,
          levelScore: newLevelScore,
          items: prev.items.map(i =>
            i.id === itemId ? randomizePosition(i, areaWidth, areaHeight) : i
          ),
        };
        if (newLevelScore >= POINTS_TO_LEVEL_UP) {
          return advanceLevel(updated);
        }
        return updated;
      }

      if (item.type === 'coin') {
        return {
          ...prev,
          coinsCollected: prev.coinsCollected + 1,
          items: prev.items.map(i =>
            i.id === itemId ? randomizePosition(i, areaWidth, areaHeight) : i
          ),
        };
      }

      if (item.type === 'poop') {
        if (prev.shielded) {
          return {
            ...prev,
            shielded: false,
            message: '🛡️ Shield blocked it!',
            items: prev.items.map(i =>
              i.id === itemId ? randomizePosition(i, areaWidth, areaHeight) : i
            ),
          };
        }

        const newLevelScore = Math.max(0, prev.levelScore - POOP_PENALTY);
        const newScore = Math.max(0, prev.score - POOP_PENALTY);

        if (newScore <= 0) {
          return {
            ...initialState,
            items: buildInitialItems(areaWidth, areaHeight),
            message: '💀 Game Over! Starting again...',
            gameOver: true,
          };
        }

        return {
          ...prev,
          score: newScore,
          levelScore: newLevelScore,
          items: prev.items.map(i =>
            i.id === itemId ? randomizePosition(i, areaWidth, areaHeight) : i
          ),
        };
      }

      return prev;
    });
  }, [playPop, advanceLevel, removeFromAnimation, areaWidth, areaHeight]);

  const restart = useCallback(() => {
    setState({
      ...initialState,
      items: buildInitialItems(areaWidth, areaHeight),
      message: '',
      gameOver: false,
    });
  }, [areaWidth, areaHeight]);

  const setPaused = useCallback((paused: boolean) => {
    setState(prev => ({ ...prev, paused }));
  }, []);

  const purchaseItem = useCallback((itemId: string, cost: number) => {
    setState(prev => {
      if (prev.coinsCollected < cost) return prev;

      const updated = { ...prev, coinsCollected: prev.coinsCollected - cost };

      switch (itemId) {
        case 'skip-level':
          return advanceLevel(updated);
        case 'extra-points':
          return { ...updated, score: updated.score + 5, levelScore: updated.levelScore + 5 };
        case 'remove-poops':
          return { ...updated, items: updated.items.filter(i => i.type !== 'poop') };
        case 'shield':
          return { ...updated, shielded: true };
        default:
          return prev;
      }
    });
  }, [advanceLevel]);

  return { state, clickItem, restart, setPaused, purchaseItem, elementRefsRef };
}
