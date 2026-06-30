import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import AccountCard from '../components/AccountCard';
import Alert from '../components/Alert';
import api from '../lib/api';

interface Account {
  id: string;
  accountNumber: string;
  type: string;
  currency: string;
  balance: { amount: number; currency: string };
  status: string;
}

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await api.get('/accounts');
        setAccounts(res.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load accounts');
      } finally {
        setLoading(false);
      }
    };
    fetchAccounts();
  }, []);

  const handleCreateAccount = async () => {
    try {
      const res = await api.post('/accounts', { type: 'CHECKING', currency: 'USD' });
      setAccounts((prev) => [...prev, res.data]);
      setSuccess('Account created successfully');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create account');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-banking-blue" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {error && <Alert message={error} type="error" onClose={() => setError('')} />}
        {success && <Alert message={success} type="success" onClose={() => setSuccess('')} />}

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">My Accounts</h1>
          <div className="space-x-3">
            <button
              onClick={handleCreateAccount}
              className="bg-banking-blue text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              + New Account
            </button>
            <Link
              to="/transfer"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-medium inline-block"
            >
              Transfer
            </Link>
          </div>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <p className="text-gray-500 text-lg mb-4">No accounts yet</p>
            <button
              onClick={handleCreateAccount}
              className="bg-banking-blue text-white px-6 py-3 rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Create your first account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
