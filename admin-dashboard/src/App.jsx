import { useState } from 'react';

const API_URL = 'http://localhost:8080';

function Table({ title, columns, rows }) {
  return (
    <section>
      <h2>
        {title} ({rows.length})
      </h2>
      {rows.length === 0 ? (
        <p className="empty">Nothing yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.label}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {columns.map((c) => (
                  <td key={c.label}>{c.render ? c.render(r) : r[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

const time = (value) => new Date(value).toLocaleString();

export default function App() {
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [data, setData] = useState({ alerts: [], users: [], transactions: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadAll = async (t) => {
    const paths = ['fraud-alerts', 'users', 'transactions'];
    const results = await Promise.all(
      paths.map((p) =>
        fetch(`${API_URL}/admin/${p}`, { headers: { Authorization: `Bearer ${t}` } })
      )
    );
    if (results.some((r) => r.status === 403)) {
      throw new Error('This account is not an admin.');
    }
    if (results.some((r) => !r.ok)) {
      throw new Error('Could not load data.');
    }
    const [alerts, users, transactions] = await Promise.all(results.map((r) => r.json()));
    setData({ alerts, users, transactions });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.message ?? 'Login failed.');
      }
      await loadAll(body.token);
      setToken(body.token); // only set after the admin check passes
    } catch (err) {
      setError(err.message || 'Could not reach the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setError('');
    try {
      await loadAll(token);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
    setPassword('');
    setData({ alerts: [], users: [], transactions: [] });
  };

  if (!token) {
    return (
      <main className="login">
        <h1>Wallet Admin</h1>
        <form onSubmit={handleLogin}>
          <input
            placeholder="Admin username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header>
        <h1>Wallet Admin</h1>
        <div>
          <button onClick={handleRefresh}>Refresh</button>
          <button onClick={handleLogout}>Log out</button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <Table
        title="Fraud alerts"
        rows={data.alerts}
        columns={[
          { label: 'ID', key: 'id' },
          { label: 'User', key: 'username' },
          { label: 'Rule', key: 'rule' },
          { label: 'Details', key: 'details' },
          { label: 'Status', key: 'status' },
          { label: 'Time', render: (r) => time(r.createdAt) },
        ]}
      />

      <Table
        title="Users"
        rows={data.users}
        columns={[
          { label: 'ID', key: 'id' },
          { label: 'Name', key: 'name' },
          { label: 'Username', key: 'username' },
          { label: 'Balance', render: (r) => `Rs ${Number(r.balance).toFixed(2)}` },
          { label: 'Role', key: 'role' },
        ]}
      />

      <Table
        title="Transactions"
        rows={data.transactions}
        columns={[
          { label: 'ID', key: 'id' },
          { label: 'From', key: 'from' },
          { label: 'To', key: 'to' },
          { label: 'Amount', render: (r) => `Rs ${Number(r.amount).toFixed(2)}` },
          { label: 'Status', key: 'status' },
          { label: 'Time', render: (r) => time(r.createdAt) },
        ]}
      />
    </main>
  );
}