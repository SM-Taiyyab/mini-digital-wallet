import { View, Text, StyleSheet } from 'react-native';
import { Transaction } from '../data/fakeData';

type Props = { item: Transaction };

export default function TransactionRow({ item }: Props) {
  const isSent = item.type === 'sent';

  return (
    <View style={styles.row}>
      <Text style={styles.arrow}>{isSent ? '↑' : '↓'}</Text>
      <View style={styles.middle}>
        <Text style={styles.person}>{item.person}</Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.label}>{isSent ? 'Sent' : 'Received'}</Text>
        <Text style={[styles.amount, isSent ? styles.sentAmount : styles.receivedAmount]}>
          {isSent ? '-' : '+'}Rs {item.amount.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dddddd',
  },
  arrow: { fontSize: 24, width: 36, textAlign: 'center' },
  middle: { flex: 1 },
  person: { fontSize: 18, fontWeight: '600' },
  date: { fontSize: 14, color: '#555555' },
  right: { alignItems: 'flex-end' },
  label: { fontSize: 14, color: '#555555' },
  amount: { fontSize: 18, fontWeight: '600' },
  sentAmount: { color: '#B00020' },
  receivedAmount: { color: '#1B5E20' },
});