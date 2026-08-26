import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { CURATED_PAIRS } from '../lib/pairs';

function isJpyPair(pair: string) {
  return pair.includes('JPY');
}

function calculatePipValue(pair: string, lotSize: number): number {
  const units = lotSize * 100000;
  if (isJpyPair(pair)) {
    return (0.01 / 100) * units; // JPY pairs: pip = 0.01, quote in JPY
  }
  return (0.0001) * units; // Standard pairs: pip = 0.0001
}

export default function PipsCalculator() {
  const [selectedPair, setSelectedPair] = useState('EUR/USD');
  const [lotSize, setLotSize] = useState('0.1');
  const [pips, setPips] = useState('20');
  const [result, setResult] = useState<number | null>(null);

  function calculate() {
    const lot = parseFloat(lotSize);
    const pipCount = parseFloat(pips);
    if (isNaN(lot) || isNaN(pipCount)) return;

    const pipValue = calculatePipValue(selectedPair, lot);
    setResult(pipValue * pipCount);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pips Calculator</Text>
      <Text style={styles.subtitle}>
        See the dollar value of a pip move for a given lot size.
      </Text>

      <Text style={styles.label}>Pair</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pairRow}>
        {CURATED_PAIRS.map((pair) => (
          <TouchableOpacity
            key={pair}
            style={[styles.pairChip, selectedPair === pair && styles.pairChipSelected]}
            onPress={() => setSelectedPair(pair)}
          >
            <Text
              style={[
                styles.pairChipText,
                selectedPair === pair && styles.pairChipTextSelected,
              ]}
            >
              {pair}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Lot Size</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={lotSize}
        onChangeText={setLotSize}
        placeholder="e.g. 0.1"
        placeholderTextColor="#666"
      />

      <Text style={styles.label}>Pips</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={pips}
        onChangeText={setPips}
        placeholder="e.g. 20"
        placeholderTextColor="#666"
      />

      <TouchableOpacity style={styles.button} onPress={calculate}>
        <Text style={styles.buttonText}>Calculate</Text>
      </TouchableOpacity>

      {result !== null && (
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>Value of {pips} pips on {lotSize} lot</Text>
          <Text style={styles.resultValue}>${result.toFixed(2)}</Text>
        </View>
      )}

      <Text style={styles.disclaimer}>
        Note: gold/silver pip values differ from standard forex and aren't covered here yet.
        This doesn't confirm your broker can open this position size.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 16, marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#fff' },
  subtitle: { color: '#888', fontSize: 12, marginTop: 4, marginBottom: 12 },
  label: { color: '#aaa', fontSize: 13, marginBottom: 4, marginTop: 10 },
  pairRow: { flexDirection: 'row' },
  pairChip: {
    backgroundColor: '#262626',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  pairChipSelected: { backgroundColor: '#2563eb' },
  pairChipText: { color: '#aaa', fontSize: 13, fontWeight: '600' },
  pairChipTextSelected: { color: '#fff' },
  input: {
    backgroundColor: '#262626',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  resultBox: {
    backgroundColor: '#262626',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  resultLabel: { color: '#888', fontSize: 13 },
  resultValue: { color: '#4ade80', fontSize: 28, fontWeight: '800', marginTop: 4 },
  disclaimer: { color: '#666', fontSize: 11, marginTop: 14, fontStyle: 'italic' },
});
