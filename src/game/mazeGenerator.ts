interface LogicalCell {
  visited: boolean;
  walls: { N: boolean; S: boolean; E: boolean; W: boolean };
}

type WallSide = 'N' | 'S' | 'E' | 'W';

const OPPOSITE: Record<WallSide, WallSide> = { N: 'S', S: 'N', E: 'W', W: 'E' };
const DELTA: Record<WallSide, [number, number]> = {
  N: [-1, 0],
  S: [1, 0],
  E: [0, 1],
  W: [0, -1],
};

function generateLogicalMaze(rows: number, cols: number): LogicalCell[][] {
  const grid: LogicalCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      visited: false,
      walls: { N: true, S: true, E: true, W: true },
    }))
  );

  const stack: Position[] = [{ r: 0, c: 0 }];
  grid[0][0].visited = true;

  while (stack.length > 0) {
    const { r, c } = stack[stack.length - 1];
    const sides: WallSide[] = ['N', 'S', 'E', 'W'];
    const unvisitedNeighbors = sides
      .map((side) => {
        const [dr, dc] = DELTA[side];
        return { side, nr: r + dr, nc: c + dc };
      })
      .filter(
        ({ nr, nc }) => nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].visited
      );

    if (unvisitedNeighbors.length === 0) {
      stack.pop();
      continue;
    }

    const chosen = unvisitedNeighbors[Math.floor(Math.random() * unvisitedNeighbors.length)];
    grid[r][c].walls[chosen.side] = false;
    grid[chosen.nr][chosen.nc].walls[OPPOSITE[chosen.side]] = false;
    grid[chosen.nr][chosen.nc].visited = true;
    stack.push({ r: chosen.nr, c: chosen.nc });
  }

  return grid;
}

interface Position {
  r: number;
  c: number;
}

export function generateFineMaze(rows: number, cols: number): boolean[][] {
  const logical = generateLogicalMaze(rows, cols);
  const fineRows = rows * 2 + 1;
  const fineCols = cols * 2 + 1;
  const wall: boolean[][] = Array.from({ length: fineRows }, () => Array(fineCols).fill(true));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fr = r * 2 + 1;
      const fc = c * 2 + 1;
      wall[fr][fc] = false;
      if (!logical[r][c].walls.N) wall[fr - 1][fc] = false;
      if (!logical[r][c].walls.S) wall[fr + 1][fc] = false;
      if (!logical[r][c].walls.E) wall[fr][fc + 1] = false;
      if (!logical[r][c].walls.W) wall[fr][fc - 1] = false;
    }
  }

  return wall;
}
