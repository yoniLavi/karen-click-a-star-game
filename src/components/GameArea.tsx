import type { GameItem as GameItemType } from '../types';
import { GameItem } from './GameItem';

interface Props {
  items: GameItemType[];
  onClickItem: (id: string) => void;
  elementRefs: React.RefObject<Map<string, HTMLDivElement>>;
}

export function GameArea({ items, onClickItem, elementRefs }: Props) {
  return (
    <div className="game-area">
      {items.map(item => (
        <GameItem key={item.id} item={item} onClick={onClickItem} elementRefs={elementRefs} />
      ))}
    </div>
  );
}
