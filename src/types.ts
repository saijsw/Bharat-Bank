export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  upiId: string;
  role: 'ADMIN' | 'USER';
}

export interface Account {
  id: string;
  user_id: string;
  account_number: string;
  type: 'SAVINGS' | 'CURRENT' | 'FD';
  balance: number;
  currency: string;
  ifsc_code: string;
  status: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  account_number: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  method: 'UPI' | 'IMPS' | 'NEFT' | 'RTGS' | 'CASH';
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  counterparty_name: string;
  counterparty_account: string;
  remarks: string;
  reference_number: string;
  created_at: string;
}
