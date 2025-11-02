// src/routes/sweets.routes.ts
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { getAllSweets } from '../controllers/sweets.controller';

const router = Router();

// GET /api/sweets - Protected route to get all items (Authentication required)
router.get('/', authMiddleware, getAllSweets); 
// We will add POST, PUT, DELETE here later, using adminMiddleware for access control.

export default router;
