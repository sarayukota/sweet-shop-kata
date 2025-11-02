// src/tests/sweets.test.ts
import request from 'supertest';
import app from '../app';
import { pool } from '../db';
import { getAuthToken, USER_CREDENTIALS, ADMIN_CREDENTIALS } from './utils';

const sweetsRoute = '/api/sweets';

// Clean up the database and test users
const resetDb = async () => {
    await pool.query('DELETE FROM users WHERE email LIKE $1', ['%@example.com']);
    await pool.query('TRUNCATE sweets RESTART IDENTITY CASCADE;');
};

describe('Sweets API', () => {
    let customerToken: string;
    let adminToken: string;

    beforeAll(async () => {
        await resetDb();
        // Generate tokens for testing protected routes
        customerToken = await getAuthToken(USER_CREDENTIALS);
        adminToken = await getAuthToken(ADMIN_CREDENTIALS);
    });

    afterAll(async () => {
        await resetDb();
    });

    // --- GET /api/sweets ---
    describe(`GET ${sweetsRoute}`, () => {
        
        it('should return 401 if no token is provided', async () => {
            const res = await request(app).get(sweetsRoute);
            expect(res.statusCode).toBe(401);
            expect(res.body.message).toBe('Access denied. No token provided.');
        });
        
        it('should return 200 and an empty array of sweets when the database is empty', async () => {
            // Setup: Clear sweets table
            await pool.query('TRUNCATE sweets RESTART IDENTITY CASCADE;');
            
            const res = await request(app)
                .get(sweetsRoute)
                .set('Authorization', `Bearer ${customerToken}`);
            
            expect(res.statusCode).toBe(200); 
            expect(res.body).toEqual([]);
        });

        it('should return 200 and a list of sweets if data exists', async () => {
            // Setup: Insert one sweet directly into the database
            await pool.query(
                "INSERT INTO sweets (name, category, price, quantity) VALUES ('Gummy Bear', 'Gummy', 1.99, 10) RETURNING *;"
            );
            
            const res = await request(app)
                .get(sweetsRoute)
                .set('Authorization', `Bearer ${customerToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.length).toBeGreaterThan(0);
            expect(res.body[0]).toHaveProperty('name', 'Gummy Bear');
            expect(res.body[0]).toHaveProperty('price', 1.99);
        });
    });

});
