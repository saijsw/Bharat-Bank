import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new Database(path.join(DB_DIR, 'bank.db'));

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      upi_id TEXT UNIQUE
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      account_number TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL, -- SAVINGS, CURRENT, FD
      balance REAL NOT NULL DEFAULT 0,
      currency TEXT DEFAULT 'INR',
      ifsc_code TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE',
      FOREIGN KEY (user_id) REFERENCES users (id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      type TEXT NOT NULL, -- CREDIT, DEBIT
      amount REAL NOT NULL,
      method TEXT NOT NULL, -- UPI, IMPS, NEFT, RTGS
      status TEXT NOT NULL, -- SUCCESS, PENDING, FAILED
      counterparty_name TEXT,
      counterparty_account TEXT,
      remarks TEXT,
      reference_number TEXT UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (account_id) REFERENCES accounts (id)
    );
  `);

  // Seed data if empty
  const userCount = db.prepare('SELECT count(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    db.prepare(`
      INSERT INTO users (id, name, email, phone, upi_id)
      VALUES ('u1', 'Rahul Sharma', 'rahul.s@example.com', '+919876543210', 'rahul@okbank')
    `).run();

    db.prepare(`
      INSERT INTO accounts (id, user_id, account_number, type, balance, ifsc_code)
      VALUES 
        ('a1', 'u1', '100023456789', 'SAVINGS', 125000.50, 'HDFC0001234'),
        ('a2', 'u1', '200098765432', 'CURRENT', 450000.00, 'HDFC0001234'),
        ('a3', 'u1', '300055554444', 'FD', 500000.00, 'HDFC0001234')
    `).run();

    db.prepare(`
      INSERT INTO transactions (id, account_id, type, amount, method, status, counterparty_name, counterparty_account, remarks, reference_number, created_at)
      VALUES 
        ('t1', 'a1', 'CREDIT', 55000.00, 'NEFT', 'SUCCESS', 'Tech Corp India', 'XXXX1234', 'Salary for Feb', 'N04523456789', datetime('now', '-2 days')),
        ('t2', 'a1', 'DEBIT', 850.00, 'UPI', 'SUCCESS', 'Swiggy', 'swiggy@ybl', 'Food order', '304512345678', datetime('now', '-1 days')),
        ('t3', 'a1', 'DEBIT', 15000.00, 'IMPS', 'SUCCESS', 'Priya Sharma', 'XXXX9876', 'Rent', 'IMPS304612345', datetime('now', '-5 hours')),
        ('t4', 'a2', 'CREDIT', 120000.00, 'RTGS', 'SUCCESS', 'Client A', 'XXXX4567', 'Invoice #102', 'RTGS304712345', datetime('now', '-3 days'))
    `).run();
  }
}

export function getUserByEmail(email: string) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

export function getUserById(id: string) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

export function getAllUsers() {
  return db.prepare('SELECT * FROM users WHERE role = ?').all('USER');
}

export function getAllTransactions() {
  return db.prepare(`
    SELECT t.*, a.account_number, u.name as user_name 
    FROM transactions t
    JOIN accounts a ON t.account_id = a.id
    JOIN users u ON a.user_id = u.id
    ORDER BY t.created_at DESC
    LIMIT 100
  `).all();
}
export function getAccounts(userId: string) {
  return db.prepare('SELECT * FROM accounts WHERE user_id = ?').all(userId);
}

export function getTransactions(userId: string) {
  return db.prepare(`
    SELECT t.*, a.account_number 
    FROM transactions t
    JOIN accounts a ON t.account_id = a.id
    WHERE a.user_id = ?
    ORDER BY t.created_at DESC
    LIMIT 20
  `).all(userId);
}

export function createTransfer(userId: string, fromAccountId: string, toAccount: string, amount: number, method: string, remarks: string) {
  const account = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(fromAccountId, userId) as any;
  
  if (!account) {
    throw new Error('Account not found');
  }

  if (account.balance < amount) {
    throw new Error('Insufficient balance');
  }

  // Method specific validations
  if (method === 'IMPS' && amount > 500000) {
    throw new Error('IMPS limit exceeded. Maximum allowed is ₹5,00,000');
  }
  if (method === 'RTGS' && amount < 200000) {
    throw new Error('RTGS requires a minimum transfer of ₹2,00,000');
  }

  const transactionId = 'txn_' + Date.now() + Math.floor(Math.random() * 1000);
  const refNumber = method + Date.now();

  const transaction = db.transaction(() => {
    // Deduct balance
    db.prepare('UPDATE accounts SET balance = balance - ? WHERE id = ?').run(amount, fromAccountId);
    
    // Create transaction record
    db.prepare(`
      INSERT INTO transactions (id, account_id, type, amount, method, status, counterparty_name, counterparty_account, remarks, reference_number)
      VALUES (?, ?, 'DEBIT', ?, ?, 'SUCCESS', 'External Transfer', ?, ?, ?)
    `).run(transactionId, fromAccountId, amount, method, toAccount, remarks, refNumber);

    return db.prepare('SELECT * FROM transactions WHERE id = ?').get(transactionId);
  });

  return transaction();
}

export function depositCash(userId: string, accountId: string, amount: number, remarks: string) {
  const account = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(accountId, userId) as any;
  
  if (!account) {
    throw new Error('Account not found');
  }

  if (amount <= 0) {
    throw new Error('Invalid deposit amount');
  }

  const transactionId = 'txn_' + Date.now() + Math.floor(Math.random() * 1000);
  const refNumber = 'DEP' + Date.now();

  const transaction = db.transaction(() => {
    // Add balance
    db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(amount, accountId);
    
    // Create transaction record
    db.prepare(`
      INSERT INTO transactions (id, account_id, type, amount, method, status, counterparty_name, counterparty_account, remarks, reference_number)
      VALUES (?, ?, 'CREDIT', ?, 'CASH', 'SUCCESS', 'Self Deposit', 'CASH', ?, ?)
    `).run(transactionId, accountId, amount, remarks, refNumber);

    return db.prepare('SELECT * FROM transactions WHERE id = ?').get(transactionId);
  });

  return transaction();
}

export function withdrawCash(userId: string, accountId: string, amount: number, remarks: string) {
  const account = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(accountId, userId) as any;
  
  if (!account) {
    throw new Error('Account not found');
  }

  if (amount <= 0) {
    throw new Error('Invalid withdrawal amount');
  }

  if (account.balance < amount) {
    throw new Error('Insufficient balance');
  }

  const transactionId = 'txn_' + Date.now() + Math.floor(Math.random() * 1000);
  const refNumber = 'WDL' + Date.now();

  const transaction = db.transaction(() => {
    // Deduct balance
    db.prepare('UPDATE accounts SET balance = balance - ? WHERE id = ?').run(amount, accountId);
    
    // Create transaction record
    db.prepare(`
      INSERT INTO transactions (id, account_id, type, amount, method, status, counterparty_name, counterparty_account, remarks, reference_number)
      VALUES (?, ?, 'DEBIT', ?, 'CASH', 'SUCCESS', 'Self Withdrawal', 'CASH', ?, ?)
    `).run(transactionId, accountId, amount, remarks, refNumber);

    return db.prepare('SELECT * FROM transactions WHERE id = ?').get(transactionId);
  });

  return transaction();
}
