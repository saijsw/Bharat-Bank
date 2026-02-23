import { useEffect, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { TransferForm } from './components/TransferForm';
import { Transactions } from './components/Transactions';
import { DepositWithdrawForm } from './components/DepositWithdrawForm';
import { Login } from './components/Login';
import { AdminDashboard } from './components/AdminDashboard';
import { Account, Transaction, User } from './types';
import { Building2, LayoutDashboard, LogOut, ReceiptText, User as UserIcon, ArrowDownUp, Shield } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transfer' | 'transactions' | 'cash'>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async (userId: string) => {
    setIsLoading(true);
    try {
      const [accountsRes, txRes] = await Promise.all([
        fetch(`/api/accounts?userId=${userId}`),
        fetch(`/api/transactions?userId=${userId}`)
      ]);

      const accountsData = await accountsRes.json();
      const txData = await txRes.json();

      setAccounts(accountsData);
      setTransactions(txData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'USER') {
      fetchData(user.id);
    }
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    setAccounts([]);
    setTransactions([]);
    setActiveTab('dashboard');
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <Building2 size={48} className="text-indigo-600" />
          <p className="text-gray-500 font-medium">Loading Bharat Digital Bank...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-gray-100">
          <div className="p-2 bg-indigo-600 rounded-xl text-white">
            <Building2 size={24} />
          </div>
          <div>
            <h1 className="font-semibold text-gray-900 leading-tight">Bharat Digital</h1>
            <p className="text-xs text-gray-500">{user.role === 'ADMIN' ? 'Admin Portal' : 'Core Banking'}</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {user.role === 'ADMIN' ? (
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Shield size={18} />
              Admin Dashboard
            </button>
          ) : (
            <>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('cash')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === 'cash' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ArrowDownUp size={18} />
                Cash Operations
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === 'transactions' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ReceiptText size={18} />
                Transactions
              </button>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
              <UserIcon size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.role}</p>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {user.role === 'ADMIN' ? (
            <AdminDashboard user={user} />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard 
                  accounts={accounts} 
                  transactions={transactions} 
                  onTransferClick={() => setActiveTab('transfer')} 
                />
              )}
              {activeTab === 'transfer' && (
                <TransferForm 
                  userId={user.id}
                  accounts={accounts} 
                  onBack={() => setActiveTab('dashboard')}
                  onSuccess={() => {
                    fetchData(user.id);
                    setActiveTab('dashboard');
                  }}
                />
              )}
              {activeTab === 'cash' && (
                <DepositWithdrawForm 
                  userId={user.id}
                  accounts={accounts} 
                  onBack={() => setActiveTab('dashboard')}
                  onSuccess={() => {
                    fetchData(user.id);
                    setActiveTab('dashboard');
                  }}
                />
              )}
              {activeTab === 'transactions' && (
                <Transactions transactions={transactions} />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
