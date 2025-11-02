// src/controllers/sweets.controller.ts
import { Request, Response } from 'express';
import { pool } from '../db';

// GET /api/sweets - Protected route for listing all sweets
export const getAllSweets = async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT id, name, category, price, quantity FROM sweets ORDER BY name');
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error fetching all sweets:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// We will add createSweet (POST), updateSweet (PUT), and deleteSweet (DELETE) here later.
