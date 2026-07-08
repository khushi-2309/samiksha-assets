import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined
});

// Initialize database schema (PostgreSQL syntax)
export const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS cylinders (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        filled INTEGER DEFAULT 0,
        empty INTEGER DEFAULT 0,
        capacity INTEGER DEFAULT 0,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        price INTEGER DEFAULT 0,
        category VARCHAR(100)
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(255) PRIMARY KEY,
        customerName VARCHAR(255) NOT NULL,
        customerId VARCHAR(255),
        type VARCHAR(100),
        quantity INTEGER DEFAULT 1,
        amount INTEGER DEFAULT 0,
        paymentMethod VARCHAR(50),
        date VARCHAR(255),
        itemCategory VARCHAR(100)
      );

      CREATE TABLE IF NOT EXISTS dues (
        id VARCHAR(255) PRIMARY KEY,
        customerName VARCHAR(255) NOT NULL,
        customerId VARCHAR(255),
        lastTransaction VARCHAR(255),
        lastTransactionType VARCHAR(255),
        status VARCHAR(50),
        dueAmount INTEGER DEFAULT 0,
        avatar VARCHAR(50)
      );

      CREATE TABLE IF NOT EXISTS staff (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        role VARCHAR(100),
        status VARCHAR(50),
        lastActive VARCHAR(100)
      );

      CREATE TABLE IF NOT EXISTS accessories (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        qtyOffline INTEGER DEFAULT 0,
        qtyOnline INTEGER DEFAULT 0,
        rate INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS restock_logs (
        id VARCHAR(255) PRIMARY KEY,
        type VARCHAR(100),
        name VARCHAR(255),
        quantity INTEGER DEFAULT 0,
        date VARCHAR(255)
      );
      
      CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        type VARCHAR(100),
        format VARCHAR(50),
        timestamp VARCHAR(255),
        size VARCHAR(50)
      );
      
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(50) DEFAULT 'staff',
        company_name VARCHAR(255)
      );
    `);
  } finally {
    client.release();
  }
};

export default pool;
