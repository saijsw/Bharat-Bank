import { ArrowDownLeft, ArrowUpRight, CreditCard, Landmark, Send, Wallet } from 'lucide-react';
import { formatINR } from '../lib/utils';
import { Account, Transaction } from '../types';
import { format } from 'date-fns';

interface DashboardProps {
  accounts: Account[];
  transactions: Transaction[];
  onTransferClick: () => void;
}

export function Dashboard({ accounts, transactions, onTransferClick }: DashboardProps) {
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="space-y-6">
      {/* Total Balance Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Total Balance</p>
            <h2 className="text-4xl font-light tracking-tight text-gray-900">
              {formatINR(totalBalance)}
            </h2>
          </div>
          <button
            onClick={onTransferClick}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition-colors font-medium text-sm"
          >
            <Send size={16} />
            Transfer Money
          </button>
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {accounts.map((account) => (
          <div key={account.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                {account.type === 'SAVINGS' ? <Wallet size={20} /> : account.type === 'CURRENT' ? <CreditCard size={20} /> : <Landmark size={20} />}
              </div>
              <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                {account.type}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">A/c •••• {account.account_number.slice(-4)}</p>
              <p className="text-xl font-medium text-gray-900">{formatINR(account.balance)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-medium text-gray-900">Recent Transactions</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {transactions.slice(0, 5).map((tx) => (
            <div key={tx.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-full ${tx.type === 'CREDIT' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {tx.type === 'CREDIT' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{tx.counterparty_name || tx.remarks}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    {format(new Date(tx.created_at), 'MMM dd, yyyy HH:mm')}
                    <span>•</span>
                    <span className="font-mono">{tx.method}</span>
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
          {transactions.length === 0 && (
            <div className="px-6 py-8 text-center text-gray-500 text-sm">
              No recent transactions
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
