import { COINS_TO_SKIP, MAX_LEVEL, POINTS_TO_LEVEL_UP } from '../types';

interface Props {
  score: number;
  level: number;
  levelScore: number;
  coinsCollected: number;
}

export function ScoreBoard({ score, level, levelScore, coinsCollected }: Props) {
  return (
    <div className="scoreboard">
      <div className="score-item">
        <span className="score-label">Score</span>
        <span className="score-value">{score}</span>
      </div>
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
      <div className="score-item">
        <span className="score-label">Coins</span>
        <div className="progress-bar">
          <div
            className="progress-fill coins-fill"
            style={{ width: `${Math.min(100, (coinsCollected / COINS_TO_SKIP) * 100)}%` }}
          />
          <span className="progress-text">{coinsCollected} / {COINS_TO_SKIP}</span>
        </div>
      </div>
    </div>
  );
}
