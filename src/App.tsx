import { useCallback, useEffect, useRef, useState } from 'react';
import { GameArea } from './components/GameArea';
import { ScoreBoard } from './components/ScoreBoard';
import { useGameState } from './hooks/useGameState';
import './App.css';

const GAME_WIDTH = 500;
const GAME_HEIGHT = 400;

function App() {
  const { state, clickItem, restart } = useGameState(GAME_WIDTH, GAME_HEIGHT);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const [musicStarted, setMusicStarted] = useState(false);

  useEffect(() => {
    bgMusicRef.current = new Audio('https://actions.google.com/sounds/v1/ambiences/barnyard.ogg');
    bgMusicRef.current.loop = true;
  }, []);

  const startMusic = useCallback(() => {
    if (!musicStarted && bgMusicRef.current) {
      bgMusicRef.current.play().catch(() => {});
      setMusicStarted(true);
    }
  }, [musicStarted]);

  useEffect(() => {
    const handler = () => startMusic();
    document.addEventListener('click', handler, { once: true });
    return () => document.removeEventListener('click', handler);
  }, [startMusic]);

  useEffect(() => {
    if (state.gameOver) {
      const timer = setTimeout(restart, 2000);
      return () => clearTimeout(timer);
    }
  }, [state.gameOver, restart]);

  return (
    <div className="app">
      <h1 className="title">⭐💰 Catch Stars & Coins! 💰⭐</h1>
      <p className="subtitle">Click stars to score. Collect coins to skip levels. Avoid the poops! 💩</p>

      <ScoreBoard
        score={state.score}
        level={state.level}
        levelScore={state.levelScore}
        coinsCollected={state.coinsCollected}
      />

      <div className="message-area">
        {state.message && <div className="message">{state.message}</div>}
      </div>

      <GameArea items={state.items} onClickItem={clickItem} />

      {state.gameWon && (
        <button className="play-again-btn" onClick={restart}>
          Play Again!
        </button>
      )}
    </div>
  );
}

export default App;
