// src/app.ts
import express from 'express';
import authRoutes from './routes/auth.routes'; 
import sweetsRoutes from './routes/sweets.routes'; // Import sweets routes
import { authMiddleware } from './middleware/auth.middleware'; 
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables for app 
dotenv.config({ path: resolve(__dirname, '..', '.env') }); 

const app = express();

// Middlewares
app.use(express.json());

// --- Routes ---
app.use('/api/auth', authRoutes); 
app.use('/api/sweets', sweetsRoutes); // Add sweets routes

// --- Dummy Protected Route for Testing Middleware ---
app.get('/api/test-protected', authMiddleware, (req, res) => {
    res.status(200).json({ 
        message: 'Successfully accessed protected route',
        userId: req.userId,
        userRole: req.userRole 
    });
});

// Fallback for 404
app.use((req, res, next) => {
    res.status(404).json({ message: 'Resource not found' });
});

export default app;
