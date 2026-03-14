import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BASE_SPEED,
  COINS_TO_SKIP,
  type GameItem,
  type GameState,
  LEVEL_START_POINTS,
  MAX_LEVEL,
  MIN_SPEED,
  POINTS_TO_LEVEL_UP,
  POOP_PENALTY,
  SPEED_DECREASE_PER_LEVEL,
} from '../types';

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

function getSpeed(level: number): number {
  return Math.max(MIN_SPEED, BASE_SPEED - (level - 1) * SPEED_DECREASE_PER_LEVEL);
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

  // Auto-move items
  useEffect(() => {
    if (state.gameOver || state.gameWon) return;

    const speed = getSpeed(state.level);
    const timer = setInterval(() => {
      setState(prev => ({
        ...prev,
        items: prev.items.map(item => randomizePosition(item, areaWidth, areaHeight)),
      }));
    }, speed);

    return () => clearInterval(timer);
  }, [state.level, state.gameOver, state.gameWon, areaWidth, areaHeight]);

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
        const newCoins = prev.coinsCollected + 1;
        const updated = {
          ...prev,
          coinsCollected: newCoins,
          items: prev.items.map(i =>
            i.id === itemId ? randomizePosition(i, areaWidth, areaHeight) : i
          ),
        };
        if (newCoins >= COINS_TO_SKIP) {
          return advanceLevel({ ...updated, coinsCollected: 0 });
        }
        return updated;
      }

      if (item.type === 'poop') {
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
  }, [playPop, advanceLevel, areaWidth, areaHeight]);

  const restart = useCallback(() => {
    setState({
      ...initialState,
      items: buildInitialItems(areaWidth, areaHeight),
      message: '',
      gameOver: false,
    });
  }, [areaWidth, areaHeight]);

  return { state, clickItem, restart };
}
