import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Session = {
  name: string;
  startUTC: number; // hour in UTC, 0-23
  endUTC: number;   // hour in UTC, 0-23
};

const SESSIONS: Session[] = [
  { name: 'Sydney', startUTC: 22, endUTC: 7 },
  { name: 'Tokyo', startUTC: 0, endUTC: 9 },
  { name: 'London', startUTC: 8, endUTC: 17 },
  { name: 'New York', startUTC: 13, endUTC: 22 },
];

function isSessionActive(session: Session, utcHour: number): boolean {
  if (session.startUTC < session.endUTC) {
    return utcHour >= session.startUTC && utcHour < session.endUTC;
  }
  // wraps past midnight (e.g. Sydney 22 -> 7)
  return utcHour >= session.startUTC || utcHour < session.endUTC;
}

function isMarketClosed(now: Date): boolean {
  const day = now.getUTCDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
  const hour = now.getUTCHours();

  if (day === 6) return true; // all Saturday closed
  if (day === 0 && hour < 22) return true; // Sunday before 22:00 UTC closed
  if (day === 5 && hour >= 22) return true; // Friday after 22:00 UTC closed
  return false;
}

export default function MarketSessions() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000); // update every minute
    return () => clearInterval(interval);
  }, []);

  const closed = isMarketClosed(now);
  const utcHour = now.getUTCHours();

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Market Status</Text>
        <View style={[styles.statusBadge, closed ? styles.statusClosed : styles.statusOpen]}>
          <Text style={styles.statusText}>{closed ? 'CLOSED' : 'OPEN'}</Text>
        </View>
      </View>

      <View style={styles.sessionsRow}>
        {SESSIONS.map((session) => {
          const active = !closed && isSessionActive(session, utcHour);
          return (
            <View key={session.name} style={styles.sessionItem}>
              <View style={[styles.dot, active ? styles.dotActive : styles.dotInactive]} />
              <Text style={styles.sessionLabel}>{session.name}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { color: '#fff', fontSize: 16, fontWeight: '700' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusOpen: { backgroundColor: '#166534' },
  statusClosed: { backgroundColor: '#7f1d1d' },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  sessionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionItem: { alignItems: 'center' },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 6,
  },
  dotActive: { backgroundColor: '#4ade80' },
  dotInactive: { backgroundColor: '#444' },
  sessionLabel: { color: '#aaa', fontSize: 12 },
});
