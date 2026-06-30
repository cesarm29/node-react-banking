import { Link, useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const user = localStorage.getItem('user');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-banking-blue text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-8">
              <Link to="/dashboard" className="text-xl font-bold">BankingApp</Link>
              <div className="hidden sm:flex space-x-4">
                <Link to="/dashboard" className="hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium">Dashboard</Link>
                <Link to="/transfer" className="hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium">Transfer</Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {user && <span className="text-sm hidden sm:block">{JSON.parse(user).name}</span>}
              <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md text-sm font-medium">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
          &copy; 2026 BankingApp. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
