import React, { useState } from 'react';
import { Account } from '../types';
import { ArrowLeft, CheckCircle2, Loader2, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { formatINR } from '../lib/utils';

interface DepositWithdrawFormProps {
  userId: string;
  accounts: Account[];
  onBack: () => void;
  onSuccess: () => void;
}

export function DepositWithdrawForm({ userId, accounts, onBack, onSuccess }: DepositWithdrawFormProps) {
  const [action, setAction] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const endpoint = action === 'DEPOSIT' ? '/api/deposit' : '/api/withdraw';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          accountId,
          amount: parseFloat(amount),
          remarks: remarks || (action === 'DEPOSIT' ? 'Cash Deposit' : 'Cash Withdrawal')
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || `${action === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} failed`);
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center max-w-md mx-auto mt-10">
        <div className="flex justify-center mb-4">
          <CheckCircle2 size={64} className="text-emerald-500" />
        </div>
        <h2 className="text-2xl font-medium text-gray-900 mb-2">
          {action === 'DEPOSIT' ? 'Deposit Successful' : 'Withdrawal Successful'}
        </h2>
        <p className="text-gray-500 mb-6">Your transaction has been processed securely.</p>
        <p className="text-3xl font-light text-gray-900 mb-8">{formatINR(parseFloat(amount))}</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-medium text-gray-900 mb-6">Cash Operations</h2>
        
        <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => setAction('DEPOSIT')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
              action === 'DEPOSIT' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <ArrowDownToLine size={16} />
            Deposit
          </button>
          <button
            type="button"
            onClick={() => setAction('WITHDRAW')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
              action === 'WITHDRAW' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <ArrowUpFromLine size={16} />
            Withdraw
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 text-rose-600 text-sm rounded-xl border border-rose-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Account</label>
            <select 
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              required
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.type} •••• {acc.account_number.slice(-4)} ({formatINR(acc.balance)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
            <input 
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="1"
              step="0.01"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-lg font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remarks (Optional)</label>
            <input 
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="What's this for?"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !amount || parseFloat(amount) <= 0}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : (action === 'DEPOSIT' ? 'Deposit Cash' : 'Withdraw Cash')}
          </button>
        </form>
      </div>
    </div>
  );
}
