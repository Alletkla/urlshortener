import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type express from "express";
import supertest from "supertest";
import { setupProxyExpressApp } from "./setup";

describe('App', () => {
    let _app: express.Application;
    let server: any;
    let baseUrl: string;

    beforeAll(async () => {
        ({ app: _app, baseUrl } = await setupProxyExpressApp());
    });

    afterAll(async () => {
        if (server) {
            await new Promise(resolve => server.close(resolve));
        }
    });

    it('should handle health check', async () => {
        const response = await supertest(baseUrl).get('/status');
        expect(response.status).toBe(200);
    });

    it('should handle 404 routes', async () => {
        const response = await supertest(baseUrl).get('/nonexistent');
        expect(response.status).toBe(404);
    });
});