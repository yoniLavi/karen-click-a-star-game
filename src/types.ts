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
  paused: boolean;
  shielded: boolean;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  emoji: string;
  cost: number;
}

export const STORE_ITEMS: StoreItem[] = [
  { id: 'skip-level', name: 'Skip Level', description: 'Jump to the next level instantly', emoji: '⏭️', cost: 20 },
  { id: 'extra-points', name: '+5 Points', description: 'Add 5 points to your score', emoji: '✨', cost: 10 },
  { id: 'remove-poops', name: 'Remove Poops', description: 'Clear all poops from the field', emoji: '🧹', cost: 15 },
  { id: 'shield', name: 'Poop Shield', description: 'Next poop click does nothing', emoji: '🛡️', cost: 25 },
];

export const MAX_LEVEL = 10;
export const POINTS_TO_LEVEL_UP = 10;
export const POOP_PENALTY = 2;
export const LEVEL_START_POINTS = 2;
