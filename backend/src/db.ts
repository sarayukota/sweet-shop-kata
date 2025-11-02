// src/db.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env file outside of src
dotenv.config({ path: resolve(__dirname, '..', '.env') }); 

// PostgreSQL Connection Pool
export const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432', 10),
});

// Test the database connection
pool.connect()
    .then(() => {
        console.log('Successfully connected to PostgreSQL database!');
    })
    .catch((err) => {
        console.error('Database connection error:', err.stack);
    });
