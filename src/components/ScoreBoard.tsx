import { MAX_LEVEL, POINTS_TO_LEVEL_UP } from '../types';

interface Props {
  level: number;
  levelScore: number;
  coinsCollected: number;
  shielded: boolean;
  onOpenStore: () => void;
}

export function ScoreBoard({ level, levelScore, coinsCollected, shielded, onOpenStore }: Props) {
  return (
    <div className="scoreboard">
      <div className="score-item">
        <span className="score-label">Level</span>
        <span className="score-value">{level} / {MAX_LEVEL}</span>
      </div>
      <div className="score-item">
        <span className="score-label">Stars this level</span>
        <div className="progress-bar">
          <div
            className="progress-fill stars-fill"
            style={{ width: `${Math.min(100, (levelScore / POINTS_TO_LEVEL_UP) * 100)}%` }}
          />
          <span className="progress-text">{levelScore} / {POINTS_TO_LEVEL_UP}</span>
        </div>
      </div>
      <button className="store-btn" onClick={onOpenStore}>
        <span className="store-btn-icon">🏪</span>
        <span className="store-btn-coins">🪙 {coinsCollected}</span>
      </button>
      {shielded && <div className="shield-indicator">🛡️</div>}
    </div>
  );
}
