export type Transaction = {
  id: string;
  type: 'sent' | 'received';
  person: string;
  amount: number;
  date: string;
};

export const fakeUser = {
  name: 'Taiyyab',
  username: 'taiyyab',
  balance: 1250,
};

export const fakeTransactions: Transaction[] = [
  { id: '1', type: 'sent', person: 'Ali', amount: 200, date: '20 Dec 2026' },
  { id: '2', type: 'received', person: 'Sara', amount: 500, date: '19 Dec 2026' },
  { id: '3', type: 'sent', person: 'Ahmed', amount: 150, date: '18 Dec 2026' },
  { id: '4', type: 'received', person: 'Bilal', amount: 1000, date: '16 Dec 2026' },
  { id: '5', type: 'sent', person: 'Hina', amount: 75, date: '14 Dec 2026' },
  { id: '6', type: 'received', person: 'Usman', amount: 300, date: '12 Dec 2026' },
];