import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { getPrice } from '../lib/getPrice';

export default function LivePriceCard() {
  const [symbol, setSymbol] = useState('EUR/USD');
  const [price, setPrice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchPrice() {
    setLoading(true);
    setError(null);
    try {
      const p = await getPrice(symbol);
      setPrice(p);
    } catch (e: any) {
      setError(e.message ?? 'Failed to fetch price');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Live Price</Text>
      <Text style={styles.symbol}>{symbol}</Text>

      {loading && <ActivityIndicator />}
      {!loading && price && <Text style={styles.price}>{price}</Text>}
      {!loading && error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={fetchPrice}>
        <Text style={styles.buttonText}>Refresh</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  label: { color: '#888', fontSize: 12, marginBottom: 4 },
  symbol: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  price: { color: '#4ade80', fontSize: 28, fontWeight: '700', marginBottom: 8 },
  error: { color: '#f87171', fontSize: 13, marginBottom: 8 },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});
