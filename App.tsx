import { StatusBar } from 'expo-status-bar';
import React, { useRef } from 'react';
import {
  GestureResponderEvent,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DPad } from './src/components/DPad';
import { GameBoard } from './src/components/GameBoard';
import { useGameEngine } from './src/game/useGameEngine';

const ROWS = 9;
const COLS = 11;
const CELL_SIZE = 18;
const SWIPE_THRESHOLD = 20;

export default function App() {
  const { state, setDirection, restart } = useGameEngine(ROWS, COLS);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: GestureResponderEvent) => {
    const t = e.nativeEvent.touches[0];
    if (t) touchStart.current = { x: t.pageX, y: t.pageY };
  };

  const handleTouchEnd = (e: GestureResponderEvent) => {
    const start = touchStart.current;
    const t = e.nativeEvent.changedTouches[0];
    touchStart.current = null;
    if (!start || !t) return;

    const dx = t.pageX - start.x;
    const dy = t.pageY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? 'right' : 'left');
    } else {
      setDirection(dy > 0 ? 'down' : 'up');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <Text style={styles.title}>PAC-MAN</Text>

      <View style={[styles.hud, { width: (COLS * 2 + 1) * CELL_SIZE }]}>
        <Text style={styles.hudText} testID="score">
          Score: {state.score}
        </Text>
        <Text style={styles.hudText}>
          {'❤️'.repeat(Math.max(state.lives, 0)) || 'Game Over'}
        </Text>
      </View>

      <View
        style={styles.boardWrapper}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <GameBoard
          maze={state.maze}
          dots={state.dots}
          pacman={state.pacman}
          ghosts={state.ghosts}
          cellSize={CELL_SIZE}
        />

        {state.status !== 'playing' && (
          <View style={styles.overlay} testID="game-overlay">
            <Text style={styles.overlayText}>
              {state.status === 'won' ? 'YOU WIN!' : 'GAME OVER'}
            </Text>
            <Pressable style={styles.restartBtn} onPress={restart} testID="restart-button">
              <Text style={styles.restartText}>Play Again</Text>
            </Pressable>
          </View>
        )}
      </View>

      <DPad onDirection={setDirection} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000', alignItems: 'center', paddingTop: 40 },
  title: { color: '#ffe135', fontSize: 28, fontWeight: 'bold', letterSpacing: 4, marginBottom: 12 },
  hud: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  hudText: { color: '#fff', fontSize: 14 },
  boardWrapper: { position: 'relative' },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  restartBtn: { backgroundColor: '#ffe135', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  restartText: { color: '#000', fontWeight: 'bold' },
});
