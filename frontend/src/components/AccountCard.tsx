import { Link } from 'react-router-dom';

interface Account {
  id: string;
  accountNumber: string;
  type: string;
  currency: string;
  balance: { amount: number; currency: string };
  status: string;
}

interface AccountCardProps {
  account: Account;
}

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  FROZEN: 'bg-blue-100 text-blue-800',
  CLOSED: 'bg-red-100 text-red-800',
};

const typeIcons: Record<string, string> = {
  SAVINGS: '🏦',
  CHECKING: '💳',
  CREDIT: '💎',
};

export default function AccountCard({ account }: AccountCardProps) {
  return (
    <Link to={`/accounts/${account.id}`}>
      <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-2xl">{typeIcons[account.type] || '🏦'}</span>
            <h3 className="text-lg font-semibold text-gray-800 mt-1">{account.type}</h3>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[account.status] || 'bg-gray-100 text-gray-800'}`}>
            {account.status}
          </span>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-gray-500">Account Number</p>
          <p className="text-sm font-mono text-gray-700">{account.accountNumber}</p>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">Balance</p>
          <p className="text-2xl font-bold text-gray-900">
            {account.balance.amount.toLocaleString('en-US', { style: 'currency', currency: account.currency })}
          </p>
        </div>
      </div>
    </Link>
  );
}
