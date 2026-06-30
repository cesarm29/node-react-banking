import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import TransactionTable from '../components/TransactionTable';
import Alert from '../components/Alert';
import api from '../lib/api';

interface Account {
  id: string;
  accountNumber: string;
  type: string;
  currency: string;
  balance: { amount: number; currency: string };
  status: string;
  createdAt: string;
}

interface Transaction {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: { amount: number; currency: string };
  type: string;
  description: string;
  status: string;
  createdAt: string;
}

export default function AccountDetail() {
  const { id } = useParams<{ id: string }>();
  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [accountRes, txRes] = await Promise.all([
          api.get(`/accounts/${id}`),
          api.get(`/transactions?accountId=${id}`),
        ]);
        setAccount(accountRes.data);
        setTransactions(txRes.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load account');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const handleFreeze = async () => {
    try {
      const res = await api.post(`/accounts/${id}/freeze`);
      setAccount(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to freeze account');
    }
  };

  const handleClose = async () => {
    if (!window.confirm('Are you sure you want to close this account?')) return;
    try {
      const res = await api.post(`/accounts/${id}/close`);
      setAccount(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to close account');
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

  if (!account) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">Account not found</p>
          <Link to="/dashboard" className="text-banking-blue hover:underline mt-4 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {error && <Alert message={error} type="error" onClose={() => setError('')} />}

        <Link to="/dashboard" className="text-banking-blue hover:underline text-sm">&larr; Back to Dashboard</Link>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{account.type} Account</h1>
              <p className="text-sm text-gray-500 mt-1">Account #{account.accountNumber}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              account.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
              account.status === 'FROZEN' ? 'bg-blue-100 text-blue-800' :
              'bg-red-100 text-red-800'
            }`}>
              {account.status}
            </span>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Current Balance</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {account.balance.amount.toLocaleString('en-US', { style: 'currency', currency: account.currency })}
            </p>
          </div>

          <div className="mt-6 flex space-x-3">
            {account.status === 'ACTIVE' && (
              <button onClick={handleFreeze} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
                Freeze Account
              </button>
            )}
            {account.status === 'ACTIVE' && (
              <button onClick={handleClose} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium">
                Close Account
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h2>
          <TransactionTable transactions={transactions} />
        </div>
      </div>
    </Layout>
  );
}
