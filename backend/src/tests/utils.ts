// src/tests/utils.ts
import request from 'supertest';
import app from '../app';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_must_be_changed'; 

export const USER_CREDENTIALS = {
    email: 'authuser@example.com',
    password: 'authpassword123',
    role: 'customer'
};

export const ADMIN_CREDENTIALS = {
    email: 'adminuser@example.com',
    password: 'adminpassword123',
    role: 'admin'
};

// Function to register and log in a user, returning the JWT token
export const getAuthToken = async (credentials = USER_CREDENTIALS) => {
    // 1. Register
    await request(app)
        .post('/api/auth/register')
        .send(credentials);
        
    // 2. Login
    const loginRes = await request(app)
        .post('/api/auth/login')
        .send(credentials);

    return loginRes.body.token as string;
};
