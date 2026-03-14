import type { GameItem as GameItemType } from '../types';

const EMOJI: Record<GameItemType['type'], string> = {
  star: '⭐',
  coin: '🪙',
  poop: '💩',
};

interface Props {
  item: GameItemType;
  onClick: (id: string) => void;
}

export function GameItem({ item, onClick }: Props) {
  return (
    <div
      className="game-item"
      style={{
        left: item.x,
        top: item.y,
      }}
      onClick={() => onClick(item.id)}
    >
      {EMOJI[item.type]}
    </div>
  );
}
