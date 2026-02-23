import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { Transaction } from '../types';
import { formatINR } from '../lib/utils';
import { format } from 'date-fns';
import { useState } from 'react';

interface TransactionsProps {
  transactions: Transaction[];
}

export function Transactions({ transactions }: TransactionsProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTransactions = transactions.filter(tx => 
    tx.counterparty_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.remarks?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.method.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-medium text-gray-900">All Transactions</h3>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text"
            placeholder="Search transactions..."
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
                <p className="text-sm font-medium text-gray-900">{tx.counterparty_name || tx.remarks}</p>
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
  );
}