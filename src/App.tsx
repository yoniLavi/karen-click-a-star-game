import { useCallback, useEffect, useRef, useState } from 'react';
import { GameArea } from './components/GameArea';
import { ScoreBoard } from './components/ScoreBoard';
import { Store } from './components/Store';
import { useGameState } from './hooks/useGameState';
import './App.css';

const GAME_WIDTH = 500;
const GAME_HEIGHT = 400;

function App() {
  const { state, clickItem, restart, setPaused, purchaseItem, elementRefsRef } = useGameState(GAME_WIDTH, GAME_HEIGHT);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const [musicStarted, setMusicStarted] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);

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

  const openStore = useCallback(() => {
    if (state.gameOver || state.gameWon) return;
    setStoreOpen(true);
    setPaused(true);
  }, [state.gameOver, state.gameWon, setPaused]);

  const closeStore = useCallback(() => {
    setStoreOpen(false);
    setPaused(false);
  }, [setPaused]);

  const handlePurchase = useCallback((itemId: string, cost: number) => {
    purchaseItem(itemId, cost);
  }, [purchaseItem]);

  return (
    <div className="app">
      <h1 className="title">⭐ Click a Star ⭐</h1>
      <p className="subtitle">Click stars to score. Collect coins to spend in the store. Avoid the poops! 💩</p>

      <ScoreBoard
        level={state.level}
        levelScore={state.levelScore}
        coinsCollected={state.coinsCollected}
        shielded={state.shielded}
        onOpenStore={openStore}
      />

      <div className="message-area">
        {state.message && <div className="message">{state.message}</div>}
      </div>

      <GameArea items={state.items} onClickItem={clickItem} elementRefs={elementRefsRef} />

      {state.gameWon && (
        <button className="play-again-btn" onClick={restart}>
          Play Again!
        </button>
      )}

      {storeOpen && (
        <Store
          coinsCollected={state.coinsCollected}
          onPurchase={handlePurchase}
          onClose={closeStore}
        />
      )}
    </div>
  );
}

export default App;
