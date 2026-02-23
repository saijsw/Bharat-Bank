import express from "express";
import { createServer as createViteServer } from "vite";
import { initDb, getAccounts, getTransactions, createTransfer, depositCash, withdrawCash, getUserByEmail, getUserById, getAllUsers, getAllTransactions } from "./src/db/index.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize database
  initDb();

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/login", (req, res) => {
    const { email } = req.body;
    try {
      const user = getUserByEmail(email);
      if (user) {
        res.json(user);
      } else {
        res.status(401).json({ error: "Invalid credentials" });
      }
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/user", (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ error: "Missing userId" });
    try {
      const user = getUserById(userId);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/accounts", (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ error: "Missing userId" });
    try {
      const accounts = getAccounts(userId);
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.get("/api/transactions", (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ error: "Missing userId" });
    try {
      const transactions = getTransactions(userId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", (req, res) => {
    try {
      const users = getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/transactions", (req, res) => {
    try {
      const transactions = getAllTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch all transactions" });
    }
  });

  app.post("/api/transfer", (req, res) => {
    try {
      const { userId, fromAccountId, toAccount, amount, method, remarks } = req.body;
      
      if (!userId || !fromAccountId || !toAccount || !amount || !method) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      if (amount <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      const transaction = createTransfer(userId, fromAccountId, toAccount, amount, method, remarks);
      res.json({ success: true, transaction });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Transfer failed" });
    }
  });

  app.post("/api/deposit", (req, res) => {
    try {
      const { userId, accountId, amount, remarks } = req.body;
      
      if (!userId || !accountId || !amount) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const transaction = depositCash(userId, accountId, amount, remarks || "Cash Deposit");
      res.json({ success: true, transaction });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Deposit failed" });
    }
  });

  app.post("/api/withdraw", (req, res) => {
    try {
      const { userId, accountId, amount, remarks } = req.body;
      
      if (!userId || !accountId || !amount) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const transaction = withdrawCash(userId, accountId, amount, remarks || "Cash Withdrawal");
      res.json({ success: true, transaction });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Withdrawal failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
