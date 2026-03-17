import { STORE_ITEMS } from '../types';

interface Props {
  coinsCollected: number;
  onPurchase: (itemId: string, cost: number) => void;
  onClose: () => void;
}

export function Store({ coinsCollected, onPurchase, onClose }: Props) {
  return (
    <div className="store-overlay" onClick={onClose}>
      <div className="store-panel" onClick={e => e.stopPropagation()}>
        <h2 className="store-title">🏪 Store</h2>
        <p className="store-coins">🪙 {coinsCollected} coins</p>

        <div className="store-items">
          {STORE_ITEMS.map(item => {
            const canAfford = coinsCollected >= item.cost;
            return (
              <button
                key={item.id}
                className={`store-item-btn ${canAfford ? '' : 'store-item-disabled'}`}
                disabled={!canAfford}
                onClick={() => onPurchase(item.id, item.cost)}
              >
                <span className="store-item-emoji">{item.emoji}</span>
                <span className="store-item-name">{item.name}</span>
                <span className="store-item-desc">{item.description}</span>
                <span className="store-item-cost">🪙 {item.cost}</span>
              </button>
            );
          })}
        </div>

        <button className="store-close-btn" onClick={onClose}>
          Back to Game
        </button>
      </div>
    </div>
  );
}
