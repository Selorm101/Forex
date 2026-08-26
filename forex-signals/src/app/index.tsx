import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MarketSessions from '@/components/MarketSessions';
import LivePriceList from '@/components/LivePriceList';
import { getHistory } from '@/lib/getHistory';
import { generateSignal, GeneratedSignal } from '@/lib/generateSignal';
import { CURATED_PAIRS } from '@/lib/pairs';
import { delay } from '@/lib/requestCache';

export default function HomeScreen() {
  const [signals, setSignals] = useState<GeneratedSignal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSignals = useCallback(async () => {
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
      await delay(500);
    }
    setSignals(results);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchSignals, 3500);
    return () => clearTimeout(timer);
  }, [fetchSignals]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSignals();
  }, [fetchSignals]);

  const renderItem = ({ item }: { item: GeneratedSignal }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.pair}>{item.pair}</Text>
        <View
          style={[
            styles.badge,
            item.signal_type === 'buy' ? styles.badgeBuy : styles.badgeSell,
          ]}
        >
          <Text style={styles.badgeText}>{item.signal_type.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Price</Text>
        <Text style={styles.value}>{item.price.toFixed(5)}</Text>
      </View>
      {item.target != null && (
        <View style={styles.row}>
          <Text style={styles.label}>Target</Text>
          <Text style={styles.value}>{item.target.toFixed(5)}</Text>
        </View>
      )}
      {item.stopLoss != null && (
        <View style={styles.row}>
          <Text style={styles.label}>Stop Loss</Text>
          <Text style={styles.value}>{item.stopLoss.toFixed(5)}</Text>
        </View>
      )}
      <View style={styles.row}>
        <Text style={styles.label}>Confidence</Text>
        <Text style={styles.value}>{item.confidence}%</Text>
      </View>
      {item.rsi != null && (
        <Text style={styles.notes}>
          RSI {item.rsi.toFixed(1)} · MACD Hist {item.macdHistogram?.toFixed(5)}
        </Text>
      )}
    </View>
  );

  const ListHeader = () => (
    <View>
      <MarketSessions />
      <LivePriceList />
      <Text style={styles.title}>Forex Signals</Text>
      <Text style={styles.subtitle}>
        Auto-generated from RSI + MACD on live market data.
      </Text>
      {loading && <Text style={styles.loading}>Analyzing markets...</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={signals}
        keyExtractor={(item) => item.pair}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={ListHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? <Text style={styles.loading}>No strong signals right now.</Text> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  loading: { textAlign: 'center', marginTop: 40, color: '#888' },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pair: { fontSize: 18, fontWeight: '700' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeBuy: { backgroundColor: '#DCFCE7' },
  badgeSell: { backgroundColor: '#FEE2E2' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: '#888', fontSize: 14 },
  value: { fontSize: 14, fontWeight: '600' },
  notes: { marginTop: 6, color: '#555', fontSize: 12, fontStyle: 'italic' },
});
