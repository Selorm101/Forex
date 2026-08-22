import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { getPrice } from '../lib/getPrice';
import { CURATED_PAIRS } from '../lib/pairs';

export default function RiskCalculator() {
  const [selectedPair, setSelectedPair] = useState<string | null>(null);
  const [fetchingPrice, setFetchingPrice] = useState(false);
  const [entry, setEntry] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [target, setTarget] = useState('');
  const [balance, setBalance] = useState('');
  const [riskPercent, setRiskPercent] = useState('1');
  const [result, setResult] = useState<{
    riskPerUnit: number;
    riskAmount: number;
    positionSize: number;
    rewardPerUnit: number | null;
    riskRewardRatio: number | null;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function selectPair(pair: string) {
    setSelectedPair(pair);
    setFetchingPrice(true);
    setError(null);
    try {
      const price = await getPrice(pair);
      setEntry(String(price));
    } catch (e: any) {
      setError(`Failed to fetch price for ${pair}`);
    } finally {
      setFetchingPrice(false);
    }
  }

  function calculate() {
    setError(null);
    const e = parseFloat(entry);
    const sl = parseFloat(stopLoss);
    const bal = parseFloat(balance);
    const riskPct = parseFloat(riskPercent);
    const tgt = target ? parseFloat(target) : null;

    if (isNaN(e) || isNaN(sl) || isNaN(bal) || isNaN(riskPct)) {
      setError('Please fill in entry, stop loss, balance, and risk %.');
      setResult(null);
      return;
    }
    if (e === sl) {
      setError('Entry and stop loss cannot be equal.');
      setResult(null);
      return;
    }

    const riskPerUnit = Math.abs(e - sl);
    const riskAmount = bal * (riskPct / 100);
    const positionSize = riskAmount / riskPerUnit;

    let rewardPerUnit: number | null = null;
    let riskRewardRatio: number | null = null;
    if (tgt !== null && !isNaN(tgt)) {
      rewardPerUnit = Math.abs(tgt - e);
      riskRewardRatio = rewardPerUnit / riskPerUnit;
    }

    setResult({ riskPerUnit, riskAmount, positionSize, rewardPerUnit, riskRewardRatio });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Risk Calculator</Text>

      <Text style={styles.label}>Select Pair</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pairRow}>
        {CURATED_PAIRS.map((pair) => (
          <TouchableOpacity
            key={pair}
            style={[styles.pairChip, selectedPair === pair && styles.pairChipSelected]}
            onPress={() => selectPair(pair)}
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

      <Text style={styles.label}>Entry Price {fetchingPrice && '(fetching...)'}</Text>
      <View style={styles.entryRow}>
        <TextInput
          style={[styles.input, styles.entryInput]}
          keyboardType="decimal-pad"
          value={entry}
          onChangeText={setEntry}
          placeholder="e.g. 1.1680"
          placeholderTextColor="#666"
        />
        {fetchingPrice && <ActivityIndicator style={styles.entrySpinner} />}
      </View>

      <Text style={styles.label}>Stop Loss</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={stopLoss}
        onChangeText={setStopLoss}
        placeholder="e.g. 1.1650"
        placeholderTextColor="#666"
      />

      <Text style={styles.label}>Target Price (optional)</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={target}
        onChangeText={setTarget}
        placeholder="e.g. 1.1740"
        placeholderTextColor="#666"
      />

      <Text style={styles.label}>Account Balance</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={balance}
        onChangeText={setBalance}
        placeholder="e.g. 500"
        placeholderTextColor="#666"
      />

      <Text style={styles.label}>Risk % per Trade</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={riskPercent}
        onChangeText={setRiskPercent}
        placeholder="e.g. 1"
        placeholderTextColor="#666"
      />

      <TouchableOpacity style={styles.button} onPress={calculate}>
        <Text style={styles.buttonText}>Calculate</Text>
      </TouchableOpacity>

      {error && <Text style={styles.error}>{error}</Text>}

      {result && (
        <View style={styles.resultBox}>
          <View style={styles.row}>
            <Text style={styles.resultLabel}>Risk per Unit</Text>
            <Text style={styles.resultValue}>{result.riskPerUnit.toFixed(5)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.resultLabel}>Amount at Risk</Text>
            <Text style={styles.resultValue}>{result.riskAmount.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.resultLabel}>Position Size (units)</Text>
            <Text style={styles.resultValue}>{result.positionSize.toFixed(2)}</Text>
          </View>
          {result.riskRewardRatio !== null && (
            <View style={styles.row}>
              <Text style={styles.resultLabel}>Risk : Reward</Text>
              <Text style={styles.resultValue}>1 : {result.riskRewardRatio.toFixed(2)}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 16 },
  label: { color: '#aaa', fontSize: 13, marginBottom: 4, marginTop: 10 },
  pairRow: { flexDirection: 'row', marginBottom: 4 },
  pairChip: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  pairChipSelected: { backgroundColor: '#2563eb' },
  pairChipText: { color: '#aaa', fontSize: 13, fontWeight: '600' },
  pairChipTextSelected: { color: '#fff' },
  entryRow: { flexDirection: 'row', alignItems: 'center' },
  entryInput: { flex: 1 },
  entrySpinner: { marginLeft: 10 },
  input: {
    backgroundColor: '#1a1a1a',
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
  error: { color: '#f87171', marginTop: 12 },
  resultBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  resultLabel: { color: '#888', fontSize: 14 },
  resultValue: { color: '#4ade80', fontSize: 16, fontWeight: '700' },
});
