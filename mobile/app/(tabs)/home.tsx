import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fakeUser, fakeTransactions } from '../../data/fakeData';
import TransactionRow from '../../components/TransactionRow';

export default function Home() {
  const recent = fakeTransactions.slice(0, 3);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Balance</Text>
        <Text style={styles.balance}>Rs {fakeUser.balance.toFixed(2)}</Text>
      </View>

      <Text style={styles.heading}>Recent Transactions</Text>
      {recent.map((t) => (
        <TransactionRow key={t.id} item={t} />
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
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
  heading: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
});