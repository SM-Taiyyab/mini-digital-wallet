import { Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fakeTransactions } from '../../data/fakeData';
import TransactionRow from '../../components/TransactionRow';

export default function History() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>History</Text>
      <FlatList
        data={fakeTransactions}
        keyExtractor={({ id }) => id}
        renderItem={({ item }) => <TransactionRow item={item} />}
        ListEmptyComponent={<Text style={styles.empty}>No transactions yet.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  empty: { fontSize: 16, color: '#555555', marginTop: 24, textAlign: 'center' },
});