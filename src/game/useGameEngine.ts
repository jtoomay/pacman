import { useCallback, useEffect, useState } from 'react';
import { createInitialState, setPacmanDirection, tick } from './engine';
import { Direction, GameState } from './types';

const TICK_MS = 200;

export function useGameEngine(rows: number, cols: number) {
  const [state, setState] = useState<GameState>(() => createInitialState(rows, cols));

  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = setInterval(() => {
      setState((prev) => tick(prev));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [state.status]);

  const setDirection = useCallback((dir: Direction) => {
    setState((prev) => setPacmanDirection(prev, dir));
  }, []);

  const restart = useCallback(() => {
    setState(createInitialState(rows, cols));
  }, [rows, cols]);

  return { state, setDirection, restart };
}
