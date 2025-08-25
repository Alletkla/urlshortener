import { describe, it, expect, beforeAll } from 'vitest';
import { crudRoutes } from '../../../src/api/routes/shortlinks';
import type express from 'express';
import supertest from 'supertest';
import { setupProxyExpressApp } from '../setup';

describe('exampleRoutes', async () => {
    let app: express.Application;
    let baseUrl: string;

    beforeAll(async () => {
        ({ app, baseUrl } = await setupProxyExpressApp());
    });

    describe('GET /:shortUrl', () => {
        it('should return 400 for bad formatted shortUrl', async () => {
            crudRoutes(app);
            const response = await supertest(baseUrl).get('/api/non-existent');
            expect(response.status).toBe(400);
        });
        it('should return 404 for non-existent shortUrl', async () => {
            crudRoutes(app);
            const response = await supertest(baseUrl).get('/api/aaaaaa');
            expect(response.status).toBe(404);
        });
    });

    describe('POST /', () => {
        it('should return 200 for protocol + domain', async () => {
            const response = await supertest(baseUrl).post('/api/').send({ url: 'https://www.google.com' });
            expect(response.status).toBe(201);
        });
        it.fails('should return 200 for domain', async () => {
            const response = await supertest(baseUrl).post('/api/').send({ url: 'www.google.com' });
            expect(response.status).toBe(201);
        });
        it('should return 200 for domain with path', async () => {
            const response = await supertest(baseUrl).post('/api/').send({ url: 'https://www.google.com/path' });
            expect(response.status).toBe(201);
        });
        it('should return 400', async () => {
            const response = await supertest(baseUrl).post('/api/').send({ url: 'invalid' });
            expect(response.status).toBe(400);
        });
        it('should return 400 for malicious url', async () => {
            const response = await supertest(baseUrl).post('/api/').send({ url: 'javascript:alert("xss")' });
            expect(response.status).toBe(400);
        });
        it('should return 400 for malicious url', async () => {
            const response = await supertest(baseUrl).post('/api/').send({ url: 'data:text/html,<script>alert("xss")</script>' });
            expect(response.status).toBe(400);
        });
    });
});