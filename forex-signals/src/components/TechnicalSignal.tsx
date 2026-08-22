import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { getHistory } from '../lib/getHistory';
import { calculateRSI, calculateMACD, getBias } from '../lib/indicators';
import { CURATED_PAIRS } from '../lib/pairs';

export default function TechnicalSignal() {
  const [selectedPair, setSelectedPair] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    rsi: number | null;
    macd: { macd: number; signal: number; histogram: number } | null;
    bias: { label: string; confidence: number };
  } | null>(null);

  async function analyze(pair: string) {
    setSelectedPair(pair);
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const closes = await getHistory(pair);
      const rsi = calculateRSI(closes);
      const macd = calculateMACD(closes);
      const bias = getBias(rsi, macd);
      setResult({ rsi, macd, bias });
    } catch (e: any) {
      setError(`Failed to analyze ${pair}`);
    } finally {
      setLoading(false);
    }
  }

  const biasColor =
    result?.bias.label === 'Bullish'
      ? '#4ade80'
      : result?.bias.label === 'Bearish'
      ? '#f87171'
      : '#aaa';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Technical Signal</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pairRow}>
        {CURATED_PAIRS.map((pair) => (
          <TouchableOpacity
            key={pair}
            style={[styles.pairChip, selectedPair === pair && styles.pairChipSelected]}
            onPress={() => analyze(pair)}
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

      {loading && <ActivityIndicator style={{ marginTop: 16 }} />}
      {error && <Text style={styles.error}>{error}</Text>}

      {result && !loading && (
        <View style={styles.resultBox}>
          <Text style={[styles.biasLabel, { color: biasColor }]}>
            {result.bias.label} ({result.bias.confidence}%)
          </Text>
          <View style={styles.row}>
            <Text style={styles.resultLabel}>RSI (14)</Text>
            <Text style={styles.resultValue}>
              {result.rsi !== null ? result.rsi.toFixed(2) : 'N/A'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.resultLabel}>MACD Histogram</Text>
            <Text style={styles.resultValue}>
              {result.macd !== null ? result.macd.histogram.toFixed(5) : 'N/A'}
            </Text>
          </View>
          <Text style={styles.disclaimer}>
            Based on RSI + MACD only. Not financial advice.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 16, marginBottom: 16 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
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
  error: { color: '#f87171', marginTop: 12 },
  resultBox: { marginTop: 16, borderTopWidth: 1, borderTopColor: '#333', paddingTop: 16 },
  biasLabel: { fontSize: 20, fontWeight: '800', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  resultLabel: { color: '#888', fontSize: 14 },
  resultValue: { color: '#fff', fontSize: 14, fontWeight: '600' },
  disclaimer: { color: '#666', fontSize: 11, marginTop: 10, fontStyle: 'italic' },
});
