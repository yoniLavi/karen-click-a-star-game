export interface GameItem {
  id: string;
  type: 'star' | 'coin' | 'poop';
  x: number;
  y: number;
}

export interface GameState {
  score: number;
  level: number;
  levelScore: number;
  coinsCollected: number;
  items: GameItem[];
  message: string;
  gameOver: boolean;
  gameWon: boolean;
}

export const MAX_LEVEL = 10;
export const POINTS_TO_LEVEL_UP = 10;
export const COINS_TO_SKIP = 40;
export const POOP_PENALTY = 2;
export const LEVEL_START_POINTS = 2;
export const BASE_SPEED = 2000;
export const SPEED_DECREASE_PER_LEVEL = 200;
export const MIN_SPEED = 500;
