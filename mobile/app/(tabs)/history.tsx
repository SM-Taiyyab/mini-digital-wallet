import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { API_URL } from '../../config';
import { session } from '../../session';
import { Transaction } from '../../data/fakeData';
import TransactionRow from '../../components/TransactionRow';

export default function History() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setError('');
    try {
      const response = await fetch(`${API_URL}/transactions`, {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        setError('⚠ ' + (data.message ?? 'Could not load history.'));
        return;
      }

      setItems(
        data.map((t: any) => ({
          id: String(t.id),
          type: t.type,
          person: t.person,
          amount: Number(t.amount),
          date: String(t.createdAt).slice(0, 10),
        }))
      );
    } catch (e) {
      setError('⚠ Could not reach the server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Reload every time this tab is shown.
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>History</Text>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={({ id }) => id}
          renderItem={({ item }) => <TransactionRow item={item} />}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={<Text style={styles.empty}>No transactions yet.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  error: { color: '#c0392b', marginBottom: 12 },
  empty: { fontSize: 16, color: '#555555', marginTop: 12 },
});