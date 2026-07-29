import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ghost, Position } from '../game/types';

interface Props {
  maze: boolean[][];
  dots: Set<string>;
  pacman: { pos: Position };
  ghosts: Ghost[];
  cellSize: number;
}

export function GameBoard({ maze, dots, pacman, ghosts, cellSize }: Props) {
  const rows = maze.length;
  const cols = maze[0].length;

  return (
    <View style={{ width: cols * cellSize, height: rows * cellSize, backgroundColor: '#000' }}>
      {maze.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((isWall, c) => {
            const hasDot = dots.has(`${r},${c}`);
            return (
              <View
                key={c}
                style={[
                  styles.cell,
                  {
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: isWall ? '#1a1aff' : '#000',
                  },
                ]}
              >
                {hasDot && (
                  <View
                    style={{
                      width: Math.max(cellSize * 0.22, 2),
                      height: Math.max(cellSize * 0.22, 2),
                      borderRadius: cellSize,
                      backgroundColor: '#ffd8a8',
                    }}
                  />
                )}
              </View>
            );
          })}
        </View>
      ))}

      <View
        testID="pacman"
        style={[
          styles.entity,
          {
            left: pacman.pos.c * cellSize,
            top: pacman.pos.r * cellSize,
            width: cellSize,
            height: cellSize,
            borderRadius: cellSize / 2,
            backgroundColor: '#ffe135',
          },
        ]}
      />

      {ghosts.map((g, i) => (
        <View
          key={i}
          testID={`ghost-${i}`}
          style={[
            styles.entity,
            {
              left: g.pos.c * cellSize,
              top: g.pos.r * cellSize,
              width: cellSize,
              height: cellSize,
              borderRadius: cellSize / 2,
              backgroundColor: g.color,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { alignItems: 'center', justifyContent: 'center' },
  entity: { position: 'absolute' },
});
