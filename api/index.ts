import express from 'express';
import cors from 'cors';
import pool from './db';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'samiksha-secure-key-dev-123';

// Auth Middleware
export const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Invalid token.' });
    req.user = user;
    next();
  });
};

// Serve static files from the frontend build
app.use(express.static(path.join(__dirname, '../dist')));

// AUTHENTICATION ROUTES
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, companyName } = req.body;
    
    // Check if user exists
    const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = 'USR-' + Math.random().toString(36).substr(2, 9);

    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, company_name) VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, name, email, passwordHash, role, companyName]
    );

    res.status(201).json({ success: true, message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (rows.length === 0) return res.status(400).json({ error: 'Invalid credentials' });
    
    const user = rows[0];
    if (user.role !== role) return res.status(400).json({ error: 'Role mismatch' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name, companyName: user.company_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role, companyName: user.company_name } });
  } catch (err) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

app.post('/api/auth/change-password', authenticateToken, async (req: any, res: any) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!validPassword) return res.status(400).json({ error: 'Incorrect current password' });

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newPasswordHash, userId]);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error during password change' });
  }
});

// CYLINDERS
app.get('/api/cylinders', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM cylinders');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/cylinders', authenticateToken, async (req, res) => {
  try {
    const { id, name, description, filled, empty, capacity, status, price, category } = req.body;
    await pool.query(`
      INSERT INTO cylinders (id, name, description, filled, empty, capacity, status, price, category)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        filled = EXCLUDED.filled,
        empty = EXCLUDED.empty,
        capacity = EXCLUDED.capacity,
        status = EXCLUDED.status,
        price = EXCLUDED.price,
        category = EXCLUDED.category
    `, [id, name, description, filled, empty, capacity, status, price, category]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/cylinders/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM cylinders WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// TRANSACTIONS
app.get('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM transactions ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const { id, customerName, customerId, type, quantity, amount, paymentMethod, date, itemCategory } = req.body;
    await pool.query(`
      INSERT INTO transactions (id, customerName, customerId, type, quantity, amount, paymentMethod, date, itemCategory)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [id, customerName, customerId, type, quantity, amount, paymentMethod, date, itemCategory]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/transactions/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM transactions WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// DUES
app.get('/api/dues', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM dues ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/dues', authenticateToken, async (req, res) => {
  try {
    const { id, customerName, customerId, lastTransaction, lastTransactionType, status, dueAmount, avatar } = req.body;
    await pool.query(`
      INSERT INTO dues (id, customerName, customerId, lastTransaction, lastTransactionType, status, dueAmount, avatar)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO UPDATE SET
        customerName = EXCLUDED.customerName,
        customerId = EXCLUDED.customerId,
        lastTransaction = EXCLUDED.lastTransaction,
        lastTransactionType = EXCLUDED.lastTransactionType,
        status = EXCLUDED.status,
        dueAmount = EXCLUDED.dueAmount,
        avatar = EXCLUDED.avatar
    `, [id, customerName, customerId, lastTransaction, lastTransactionType, status, dueAmount, avatar]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/dues/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM dues WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// STAFF
app.get('/api/staff', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM staff');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/staff', authenticateToken, async (req, res) => {
  try {
    const { id, name, email, role, status, lastActive } = req.body;
    await pool.query(`
      INSERT INTO staff (id, name, email, role, status, lastActive)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        email = EXCLUDED.email,
        role = EXCLUDED.role,
        status = EXCLUDED.status,
        lastActive = EXCLUDED.lastActive
    `, [id, name, email, role, status, lastActive]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/staff/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM staff WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// ACCESSORIES
app.get('/api/accessories', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM accessories');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/accessories', authenticateToken, async (req, res) => {
  try {
    const { id, name, qtyOffline, qtyOnline, rate } = req.body;
    await pool.query(`
      INSERT INTO accessories (id, name, qtyOffline, qtyOnline, rate)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        qtyOffline = EXCLUDED.qtyOffline,
        qtyOnline = EXCLUDED.qtyOnline,
        rate = EXCLUDED.rate
    `, [id, name, qtyOffline, qtyOnline, rate]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// RESTOCK LOGS
app.get('/api/restock', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM restock_logs ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/restock', authenticateToken, async (req, res) => {
  try {
    const { id, type, name, quantity, date } = req.body;
    await pool.query(`
      INSERT INTO restock_logs (id, type, name, quantity, date)
      VALUES ($1, $2, $3, $4, $5)
    `, [id, type, name, quantity, date]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/restock/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM restock_logs WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// REPORTS
app.get('/api/reports', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM reports ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/reports', authenticateToken, async (req, res) => {
  try {
    const { id, name, type, format, timestamp, size } = req.body;
    await pool.query(`
      INSERT INTO reports (id, name, type, format, timestamp, size)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [id, name, type, format, timestamp, size]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/reports/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM reports WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// NOTIFICATIONS (Simulated)
app.post('/api/notifications', (req, res) => {
  const { channel, contact, transaction } = req.body;
  console.log(`\n======================================`);
  console.log(`🚀 [SIMULATED ${channel?.toUpperCase()} SENT]`);
  console.log(`To: ${contact}`);
  console.log(`Message: Receipt for Transaction ${transaction?.id} - Amount: ₹${transaction?.amount}`);
  console.log(`======================================\n`);
  
  setTimeout(() => {
    res.json({ success: true, message: `${channel} sent successfully!` });
  }, 1000);
});

// BATCH CLEAR
app.post('/api/clear-all', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM cylinders');
    await pool.query('DELETE FROM transactions');
    await pool.query('DELETE FROM dues');
    await pool.query('DELETE FROM staff');
    await pool.query('DELETE FROM reports');
    await pool.query('DELETE FROM restock_logs');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// INITIALIZE DATABASE
import { initDB } from './db';
app.get('/api/init', async (req, res) => {
  try {
    await initDB();
    res.send(`
      <html>
        <body style="font-family: system-ui, sans-serif; text-align: center; padding: 50px; background: #0f172a; color: white;">
          <h1 style="color: #14b8a6;">✅ Database Initialized Successfully!</h1>
          <p>All PostgreSQL tables have been created on Vercel.</p>
          <a href="/" style="display: inline-block; margin-top: 20px; padding: 10px 20px; background: #14b8a6; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">Return to App</a>
        </body>
      </html>
    `);
  } catch (err: any) {
    res.status(500).send(`<h1>Error initializing database: ${err.message}</h1>`);
  }
});

// Catch-all to serve the frontend for non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// Always listen on a port for Railway
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
