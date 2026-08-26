import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RiskCalculator from '@/components/RiskCalculator';
import TechnicalSignal from '@/components/TechnicalSignal';
import PipsCalculator from '@/components/PipsCalculator';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <RiskCalculator />
        <TechnicalSignal />
        <PipsCalculator />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#000' },
  scrollContent: { paddingBottom: 40 },
});
