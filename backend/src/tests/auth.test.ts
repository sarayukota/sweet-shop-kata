// src/tests/auth.test.ts
import request from 'supertest';
import app from '../app';
import { pool } from '../db'; 

const USER_CREDENTIALS = {
    email: 'testlogin@example.com',
    password: 'securePassword123',
    role: 'customer'
};

// Helper function to register a user before testing login
const registerUser = async (email = USER_CREDENTIALS.email, password = USER_CREDENTIALS.password, role = USER_CREDENTIALS.role) => {
    return request(app)
        .post('/api/auth/register')
        .send({ email, password, role });
}

// Use this to ensure test isolation
const resetDb = async () => {
    // Clear all test data between runs
    await pool.query('DELETE FROM users WHERE email LIKE $1 OR email = $2', ['%@example.com', USER_CREDENTIALS.email]); 
};

describe('Auth Routes', () => {
    
    // Reset database before each test
    beforeEach(resetDb);

    // --- Registration Tests ---
    describe('POST /api/auth/register', () => {
        
        it('should register a new user successfully with valid data', async () => {
            const res = await registerUser('testregister@example.com', 'password123', 'admin');
            
            expect(res.statusCode).toEqual(201);
            expect(res.body.user).toHaveProperty('email', 'testregister@example.com');
            expect(res.body.user).toHaveProperty('role', 'admin');
            expect(res.body.user).not.toHaveProperty('password_hash'); 
        });

        it('should return 400 if email is missing', async () => {
            const res = await request(app).post('/api/auth/register').send({ password: 'password123' });
            expect(res.statusCode).toEqual(400);
        });

        it('should return 409 if email is already in use', async () => {
            await registerUser('duplicate@example.com', 'password123');
            const res = await registerUser('duplicate@example.com', 'password456');
            expect(res.statusCode).toEqual(409);
        });
    });

    // --- Login Tests ---
    describe('POST /api/auth/login', () => {
        
        it('should successfully log in a registered user and return a JWT token', async () => {
            // Setup: Register a user first
            await registerUser();
            
            const res = await request(app)
                .post('/api/auth/login')
                .send(USER_CREDENTIALS); // email and password
            
            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('token');
            expect(typeof res.body.token).toBe('string');
            expect(res.body).toHaveProperty('user');
            expect(res.body.user.email).toBe(USER_CREDENTIALS.email);
            expect(res.body.user).not.toHaveProperty('password_hash');
        });

        it('should return 401 Unauthorized for bad password', async () => {
            // Setup: Register a user first
            await registerUser();
            
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: USER_CREDENTIALS.email,
                    password: 'wrongpassword'
                });
            
            expect(res.statusCode).toEqual(401);
            expect(res.body.message).toBe('Invalid credentials');
        });

        it('should return 404 Not Found if user does not exist', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'notfound@example.com',
                    password: 'anypassword'
                });
            
            expect(res.statusCode).toEqual(404);
            expect(res.body.message).toBe('User not found');
        });
    });
});
