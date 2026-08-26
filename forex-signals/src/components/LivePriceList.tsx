import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { getPrice } from '../lib/getPrice';
import { CURATED_PAIRS } from '../lib/pairs';
import { delay } from '../lib/requestCache';

type PriceState = {
  [pair: string]: { price: string | null; loading: boolean; error: boolean };
};

export default function LivePriceList() {
  const [prices, setPrices] = useState<PriceState>(() =>
    Object.fromEntries(CURATED_PAIRS.map((p) => [p, { price: null, loading: false, error: false }]))
  );

  async function fetchAll() {
    setPrices((prev) => {
      const next = { ...prev };
      CURATED_PAIRS.forEach((p) => {
        next[p] = { ...next[p], loading: true, error: false };
      });
      return next;
    });

    for (const pair of CURATED_PAIRS) {
      try {
        const price = await getPrice(pair);
        const numeric = Number(price);
        if (!price || isNaN(numeric)) {
          setPrices((prev) => ({ ...prev, [pair]: { price: null, loading: false, error: true } }));
        } else {
          setPrices((prev) => ({ ...prev, [pair]: { price: String(price), loading: false, error: false } }));
        }
      } catch {
        setPrices((prev) => ({ ...prev, [pair]: { price: null, loading: false, error: true } }));
      }
      await delay(300);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Live Prices</Text>
        <TouchableOpacity onPress={fetchAll}>
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {CURATED_PAIRS.map((pair) => {
        const state = prices[pair];
        return (
          <View key={pair} style={styles.row}>
            <Text style={styles.pairLabel}>{pair}</Text>
            {state.loading && <ActivityIndicator size="small" />}
            {!state.loading && state.error && <Text style={styles.errorText}>Unavailable</Text>}
            {!state.loading && !state.error && state.price && (
              <Text style={styles.priceText}>{state.price}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 16, marginBottom: 16 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { color: '#fff', fontSize: 16, fontWeight: '700' },
  refreshText: { color: '#2563eb', fontSize: 13, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  pairLabel: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  priceText: { color: '#4ade80', fontSize: 15, fontWeight: '700' },
  errorText: { color: '#f87171', fontSize: 12 },
});
