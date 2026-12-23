import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { API_URL } from '../../config';
import { session } from '../../session';
import { Transaction } from '../../data/fakeData';
import TransactionRow from '../../components/TransactionRow';

export default function Home() {
  const [balance, setBalance] = useState<number | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setError('');
    try {
      const headers = { Authorization: `Bearer ${session.token}` };

      const walletRes = await fetch(`${API_URL}/wallet`, { headers });
      const walletData = await walletRes.json();
      if (!walletRes.ok) {
        setError('⚠ ' + (walletData.message ?? 'Could not load balance.'));
        return;
      }
      setBalance(Number(walletData.balance));

      const txRes = await fetch(`${API_URL}/transactions`, { headers });
      const txData = await txRes.json();
      if (!txRes.ok) {
        setError('⚠ ' + (txData.message ?? 'Could not load transactions.'));
        return;
      }
      const mapped: Transaction[] = txData.map((t: any) => ({
        id: String(t.id),
        type: t.type,
        person: t.person,
        amount: Number(t.amount),
        date: String(t.createdAt).slice(0, 10),
      }));
      setRecent(mapped.slice(0, 3));
    } catch (e) {
      setError('⚠ Could not reach the server.');
    } finally {
      setLoading(false);
    }
  };

  // Runs every time this tab is shown, so the balance is fresh after a transfer.
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.hello}>Hello, {session.user?.name}</Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Balance</Text>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 12 }} />
        ) : (
          <Text style={styles.balance}>
            Rs {balance !== null ? balance.toFixed(2) : '--'}
          </Text>
        )}
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.heading}>Recent Transactions</Text>
      {!loading && recent.length === 0 && error === '' && (
        <Text style={styles.empty}>No transactions yet.</Text>
      )}
      {recent.map((t) => (
        <TransactionRow key={t.id} item={t} />
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
  hello: { fontSize: 18, color: '#555555', marginBottom: 12 },
  balanceCard: {
    borderWidth: 1,
    borderColor: '#888888',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  balanceLabel: { fontSize: 16, color: '#555555' },
  balance: { fontSize: 40, fontWeight: 'bold', marginTop: 4 },
  error: { color: '#c0392b', marginBottom: 12 },
  heading: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  empty: { fontSize: 16, color: '#555555' },
});