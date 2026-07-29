import { generateFineMaze } from './mazeGenerator';
import { Direction, GameState, Ghost, Position } from './types';

const GHOST_COLORS = ['#ff3b30', '#ff9500', '#5ac8fa'];
const CHASE_CHANCE = 0.7;

function posKey(pos: Position): string {
  return `${pos.r},${pos.c}`;
}

function movePos(pos: Position, dir: Direction): Position {
  switch (dir) {
    case 'up':
      return { r: pos.r - 1, c: pos.c };
    case 'down':
      return { r: pos.r + 1, c: pos.c };
    case 'left':
      return { r: pos.r, c: pos.c - 1 };
    case 'right':
      return { r: pos.r, c: pos.c + 1 };
    default:
      return pos;
  }
}

function isOpen(maze: boolean[][], pos: Position): boolean {
  if (pos.r < 0 || pos.r >= maze.length || pos.c < 0 || pos.c >= maze[0].length) return false;
  return !maze[pos.r][pos.c];
}

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
  none: 'none',
};

const ALL_DIRECTIONS: Direction[] = ['up', 'down', 'left', 'right'];

function moveGhost(ghost: Ghost, pacmanPos: Position, maze: boolean[][]): Ghost {
  let candidates = ALL_DIRECTIONS.filter((d) => isOpen(maze, movePos(ghost.pos, d)));

  if (candidates.length > 1 && ghost.dir !== 'none') {
    const withoutReverse = candidates.filter((d) => d !== OPPOSITE[ghost.dir]);
    if (withoutReverse.length > 0) candidates = withoutReverse;
  }

  if (candidates.length === 0) {
    return ghost;
  }

  let chosen: Direction;
  if (Math.random() < CHASE_CHANCE) {
    chosen = candidates.reduce((best, d) => {
      const p = movePos(ghost.pos, d);
      const bp = movePos(ghost.pos, best);
      const dist = Math.abs(p.r - pacmanPos.r) + Math.abs(p.c - pacmanPos.c);
      const bestDist = Math.abs(bp.r - pacmanPos.r) + Math.abs(bp.c - pacmanPos.c);
      return dist < bestDist ? d : best;
    }, candidates[0]);
  } else {
    chosen = candidates[Math.floor(Math.random() * candidates.length)];
  }

  return { ...ghost, pos: movePos(ghost.pos, chosen), dir: chosen };
}

export function createInitialState(rows: number, cols: number): GameState {
  const maze = generateFineMaze(rows, cols);
  const fineRows = maze.length;
  const fineCols = maze[0].length;

  const pacmanStart: Position = { r: 1, c: 1 };
  const ghostStarts: Position[] = [
    { r: 1, c: fineCols - 2 },
    { r: fineRows - 2, c: 1 },
    { r: fineRows - 2, c: fineCols - 2 },
  ];

  const dots = new Set<string>();
  for (let r = 0; r < fineRows; r++) {
    for (let c = 0; c < fineCols; c++) {
      if (!maze[r][c]) dots.add(posKey({ r, c }));
    }
  }
  dots.delete(posKey(pacmanStart));
  ghostStarts.forEach((pos) => dots.delete(posKey(pos)));

  const initialGhosts: Ghost[] = ghostStarts.map((pos, i) => ({
    pos,
    dir: 'none',
    color: GHOST_COLORS[i % GHOST_COLORS.length],
  }));

  return {
    maze,
    dots,
    totalDots: dots.size,
    pacman: { pos: pacmanStart, dir: 'none', nextDir: 'none' },
    ghosts: initialGhosts.map((g) => ({ ...g })),
    score: 0,
    lives: 3,
    status: 'playing',
    initialPacmanPos: pacmanStart,
    initialGhosts,
  };
}

export function tick(state: GameState): GameState {
  if (state.status !== 'playing') return state;

  const { maze } = state;
  let dir = state.pacman.dir;
  const { nextDir } = state.pacman;

  if (nextDir !== 'none' && isOpen(maze, movePos(state.pacman.pos, nextDir))) {
    dir = nextDir;
  }

  let pacmanPos = state.pacman.pos;
  if (dir !== 'none' && isOpen(maze, movePos(pacmanPos, dir))) {
    pacmanPos = movePos(pacmanPos, dir);
  }

  const dots = new Set(state.dots);
  let score = state.score;
  const key = posKey(pacmanPos);
  if (dots.has(key)) {
    dots.delete(key);
    score += 10;
  }

  let ghosts = state.ghosts.map((g) => moveGhost(g, pacmanPos, maze));

  let lives = state.lives;
  let status: GameState['status'] = state.status;
  const hitGhost = ghosts.some((g) => g.pos.r === pacmanPos.r && g.pos.c === pacmanPos.c);

  if (hitGhost) {
    lives -= 1;
    if (lives <= 0) {
      status = 'lost';
    } else {
      pacmanPos = state.initialPacmanPos;
      dir = 'none';
      ghosts = state.initialGhosts.map((g) => ({ ...g }));
    }
  } else if (dots.size === 0) {
    status = 'won';
  }

  return {
    ...state,
    dots,
    score,
    lives,
    status,
    pacman: { pos: pacmanPos, dir, nextDir },
    ghosts,
  };
}

export function setPacmanDirection(state: GameState, dir: Direction): GameState {
  if (state.status !== 'playing') return state;
  return { ...state, pacman: { ...state.pacman, nextDir: dir } };
}
