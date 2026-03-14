import type { GameItem as GameItemType } from '../types';
import { GameItem } from './GameItem';

interface Props {
  items: GameItemType[];
  onClickItem: (id: string) => void;
}

export function GameArea({ items, onClickItem }: Props) {
  return (
    <div className="game-area">
      {items.map(item => (
        <GameItem key={item.id} item={item} onClick={onClickItem} />
      ))}
    </div>
  );
}
