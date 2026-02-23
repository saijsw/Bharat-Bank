import React, { useEffect, useState } from 'react';
import { User, Transaction } from '../types';
import { formatINR } from '../lib/utils';
import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight, Search, Users, Activity, ShieldAlert } from 'lucide-react';

interface AdminDashboardProps {
  user: User;
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<(Transaction & { user_name: string })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [usersRes, txRes] = await Promise.all([
          fetch('/api/admin/users'),
          fetch('/api/admin/transactions')
        ]);
        
        const usersData = await usersRes.json();
        const txData = await txRes.json();
        
        setUsers(usersData);
        setTransactions(txData);
      } catch (error) {
        console.error('Failed to fetch admin data', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500">Loading admin data...</div>
      </div>
    );
  }

  const filteredTransactions = transactions.filter(tx => 
    tx.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.reference_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.method.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalVolume = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-medium text-gray-900 mb-6">System Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
            <div className="flex items-center gap-3 mb-2">
              <Users size={20} className="text-indigo-600" />
              <h3 className="font-medium text-indigo-900">Total Users</h3>
            </div>
            <p className="text-3xl font-light text-indigo-900">{users.length}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
            <div className="flex items-center gap-3 mb-2">
              <Activity size={20} className="text-emerald-600" />
              <h3 className="font-medium text-emerald-900">Transaction Volume</h3>
            </div>
            <p className="text-3xl font-light text-emerald-900">{formatINR(totalVolume)}</p>
          </div>
          <div className="bg-rose-50 rounded-xl p-5 border border-rose-100">
            <div className="flex items-center gap-3 mb-2">
              <ShieldAlert size={20} className="text-rose-600" />
              <h3 className="font-medium text-rose-900">Failed Transactions</h3>
            </div>
            <p className="text-3xl font-light text-rose-900">
              {transactions.filter(t => t.status === 'FAILED').length}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-medium text-gray-900">Global Transaction Ledger</h3>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search user, ref, method..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm w-full sm:w-64"
            />
          </div>
        </div>
        
        <div className="divide-y divide-gray-100">
          {filteredTransactions.map((tx) => (
            <div key={tx.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-full ${tx.type === 'CREDIT' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {tx.type === 'CREDIT' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{tx.user_name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    {format(new Date(tx.created_at), 'MMM dd, yyyy HH:mm')}
                    <span>•</span>
                    <span className="font-mono">{tx.method}</span>
                    <span>•</span>
                    <span>Ref: {tx.reference_number}</span>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${tx.type === 'CREDIT' ? 'text-emerald-600' : 'text-gray-900'}`}>
                  {tx.type === 'CREDIT' ? '+' : '-'}{formatINR(tx.amount)}
                </p>
                <p className="text-xs text-gray-500">A/c •••• {tx.account_number.slice(-4)}</p>
              </div>
            </div>
          ))}
          {filteredTransactions.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-500 text-sm">
              No transactions found matching "{searchTerm}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
