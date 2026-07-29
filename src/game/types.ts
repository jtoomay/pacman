export type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

export interface Position {
  r: number;
  c: number;
}

export interface Ghost {
  pos: Position;
  dir: Direction;
  color: string;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  maze: boolean[][];
  dots: Set<string>;
  totalDots: number;
  pacman: { pos: Position; dir: Direction; nextDir: Direction };
  ghosts: Ghost[];
  score: number;
  lives: number;
  status: GameStatus;
  initialPacmanPos: Position;
  initialGhosts: Ghost[];
}
