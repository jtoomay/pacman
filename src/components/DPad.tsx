import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Direction } from '../game/types';

interface Props {
  onDirection: (dir: Direction) => void;
}

export function DPad({ onDirection }: Props) {
  return (
    <View style={styles.container}>
      <Pressable
        testID="dpad-up"
        style={styles.btn}
        onPress={() => onDirection('up')}
      >
        <Text style={styles.arrow}>▲</Text>
      </Pressable>
      <View style={styles.row}>
        <Pressable
          testID="dpad-left"
          style={styles.btn}
          onPress={() => onDirection('left')}
        >
          <Text style={styles.arrow}>◀</Text>
        </Pressable>
        <View style={styles.spacer} />
        <Pressable
          testID="dpad-right"
          style={styles.btn}
          onPress={() => onDirection('right')}
        >
          <Text style={styles.arrow}>▶</Text>
        </Pressable>
      </View>
      <Pressable
        testID="dpad-down"
        style={styles.btn}
        onPress={() => onDirection('down')}
      >
        <Text style={styles.arrow}>▼</Text>
      </Pressable>
    </View>
  );
}

const BTN_SIZE = 48;

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginTop: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  spacer: { width: BTN_SIZE },
  btn: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    margin: 4,
    borderRadius: 8,
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: { color: '#ffe135', fontSize: 20 },
});
