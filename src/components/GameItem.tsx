import { useCallback } from 'react';
import type { GameItem as GameItemType } from '../types';

const EMOJI: Record<GameItemType['type'], string> = {
  star: '⭐',
  coin: '🪙',
  poop: '💩',
};

interface Props {
  item: GameItemType;
  onClick: (id: string) => void;
  elementRefs: React.RefObject<Map<string, HTMLDivElement>>;
}

export function GameItem({ item, onClick, elementRefs }: Props) {
  const refCallback = useCallback((el: HTMLDivElement | null) => {
    const map = elementRefs.current;
    if (!map) return;
    if (el) {
      map.set(item.id, el);
    } else {
      map.delete(item.id);
    }
  }, [item.id, elementRefs]);

  return (
    <div
      ref={refCallback}
      className="game-item"
      style={{
        left: item.x,
        top: item.y,
      }}
      onPointerDown={() => onClick(item.id)}
    >
      {EMOJI[item.type]}
    </div>
  );
}
