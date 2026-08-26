import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { getHistory } from '../lib/getHistory';
import { generateSignal, GeneratedSignal } from '../lib/generateSignal';
import { CURATED_PAIRS } from '../lib/pairs';
import { delay } from '../lib/requestCache';

export default function LiveSignals() {
  const [signals, setSignals] = useState<GeneratedSignal[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const results: GeneratedSignal[] = [];

    for (const pair of CURATED_PAIRS) {
      try {
        const closes = await getHistory(pair);
        const signal = generateSignal(pair, closes);
        if (signal && signal.signal_type !== 'neutral') {
          results.push(signal);
        }
      } catch {
        // skip pairs that fail
      }
      await delay(300);
    }

    setSignals(results);
    setLoading(false);
  }

  useEffect(() => {
    // Slight delay so LivePriceList's requests go first, avoiding a burst
    const timer = setTimeout(loadAll, 3500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live Signals</Text>
      <Text style={styles.subtitle}>
        Auto-generated from RSI + MACD. Updates each time you open the app.
      </Text>

      {loading && <ActivityIndicator style={{ marginTop: 16 }} />}

      {!loading && signals.length === 0 && (
        <Text style={styles.empty}>No strong signals right now.</Text>
      )}

      {!loading &&
        signals.map((s) => (
          <View key={s.pair} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.pair}>{s.pair}</Text>
              <View
                style={[
                  styles.badge,
                  s.signal_type === 'buy' ? styles.badgeBuy : styles.badgeSell,
                ]}
              >
                <Text style={styles.badgeText}>{s.signal_type.toUpperCase()}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Price</Text>
              <Text style={styles.value}>{s.price.toFixed(5)}</Text>
            </View>
            {s.target !== null && (
              <View style={styles.row}>
                <Text style={styles.label}>Target</Text>
                <Text style={styles.value}>{s.target.toFixed(5)}</Text>
              </View>
            )}
            {s.stopLoss !== null && (
              <View style={styles.row}>
                <Text style={styles.label}>Stop Loss</Text>
                <Text style={styles.value}>{s.stopLoss.toFixed(5)}</Text>
              </View>
            )}
            <View style={styles.row}>
              <Text style={styles.label}>Confidence</Text>
              <Text style={styles.value}>{s.confidence}%</Text>
            </View>
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 16, marginBottom: 16 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  subtitle: { color: '#666', fontSize: 11, marginBottom: 12, fontStyle: 'italic' },
  empty: { color: '#888', fontSize: 13, marginTop: 8 },
  card: {
    backgroundColor: '#262626',
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pair: { color: '#fff', fontSize: 15, fontWeight: '700' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5 },
  badgeBuy: { backgroundColor: '#166534' },
  badgeSell: { backgroundColor: '#7f1d1d' },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: '#888', fontSize: 12 },
  value: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
