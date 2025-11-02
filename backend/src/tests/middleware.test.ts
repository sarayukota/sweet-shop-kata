// src/tests/middleware.test.ts
import request from 'supertest';
import app from '../app';
import { pool } from '../db';
import { getAuthToken, USER_CREDENTIALS } from './utils';

// Helper for a dummy protected route
const protectedRoute = '/api/test-protected';

// Clean up the database before tests
const resetDb = async () => {
    await pool.query('DELETE FROM users WHERE email LIKE $1', ['%@example.com']);
};

describe('Auth Middleware', () => {
    beforeEach(resetDb);

    it('should return 401 if Authorization header is missing', async () => {
        const res = await request(app).get(protectedRoute);
        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe('Access denied. No token provided.');
    });

    it('should return 401 if the token is invalid or expired', async () => {
        const res = await request(app)
            .get(protectedRoute)
            .set('Authorization', 'Bearer invalid.jwt.token');
            
        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe('Invalid token.');
    });
    
    it('should allow access and attach user info for a valid token', async () => {
        // Setup: Get a valid token (which requires registration and login)
        const token = await getAuthToken(USER_CREDENTIALS);
        
        const res = await request(app)
            .get(protectedRoute)
            .set('Authorization', `Bearer ${token}`);
            
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe('Successfully accessed protected route');
        expect(res.body).toHaveProperty('userId');
        expect(res.body.userRole).toBe(USER_CREDENTIALS.role);
    });
});
