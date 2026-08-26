import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import MarketSessions from '@/components/MarketSessions';
import LivePriceList from '@/components/LivePriceList';
import LiveSignals from '@/components/LiveSignals';

type Signal = {
  id: string;
  pair: string;
  signal_type: 'buy' | 'sell';
  entry_price: number;
  target_price: number | null;
  stop_loss: number | null;
  confidence: 'low' | 'medium' | 'high' | null;
  notes: string | null;
  created_at: string;
};

export default function HomeScreen() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchSignals = useCallback(async () => {
    const { data, error } = await supabase
      .from('signals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMessage(JSON.stringify(error));
    } else if (data) {
      setSignals(data as Signal[]);
      setErrorMessage(null);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchSignals();
  }, [fetchSignals]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSignals();
  }, [fetchSignals]);

  const renderItem = ({ item }: { item: Signal }) => (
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
        <Text style={styles.label}>Entry</Text>
        <Text style={styles.value}>{item.entry_price}</Text>
      </View>
      {item.target_price != null && (
        <View style={styles.row}>
          <Text style={styles.label}>Target</Text>
          <Text style={styles.value}>{item.target_price}</Text>
        </View>
      )}
      {item.stop_loss != null && (
        <View style={styles.row}>
          <Text style={styles.label}>Stop Loss</Text>
          <Text style={styles.value}>{item.stop_loss}</Text>
        </View>
      )}
      {item.confidence && (
        <View style={styles.row}>
          <Text style={styles.label}>Confidence</Text>
          <Text style={styles.value}>{item.confidence}</Text>
        </View>
      )}
      {item.notes && <Text style={styles.notes}>{item.notes}</Text>}
    </View>
  );

  const ListHeader = () => (
    <View>
      <MarketSessions />
      <LivePriceList />
      <LiveSignals />
      <Text style={styles.title}>Forex Signals</Text>
      {errorMessage && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}
      {loading && <Text style={styles.loading}>Loading signals...</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={signals}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={ListHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? <Text style={styles.loading}>No signals yet.</Text> : null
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
    paddingBottom: 8,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  errorText: { color: '#991B1B', fontSize: 12 },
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
  notes: { marginTop: 6, color: '#555', fontSize: 13, fontStyle: 'italic' },
});
