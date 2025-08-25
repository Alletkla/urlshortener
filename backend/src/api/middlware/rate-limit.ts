import type { RequestHandler } from 'express';
import Logger from '@/loaders/logger.js';

interface RateLimitConfig {
    windowMs: number; // Time window in milliseconds
    maxRequests: number; // Maximum requests per window
    message?: string; // Custom error message
    statusCode?: number; // HTTP status code for rate limit exceeded
}

interface RateLimitStore {
    [key: string]: {
        count: number;
        resetTime: number;
    };
}

export class RateLimiter {
    private store: RateLimitStore = {};
    private config: RateLimitConfig;
    private logger: typeof Logger;

    constructor(config: RateLimitConfig) {
        this.config = config;
        this.logger = Logger;

        // Clean up expired entries every minute
        setInterval(() => this.cleanup(), 60000);
    }

    private cleanup(): void {
        const now = Date.now();
        for (const key in this.store) {
            if (this.store[key].resetTime < now) {
                delete this.store[key];
            }
        }
    }

    private getKey(req: any): string {
        // Use IP address and user agent for rate limiting - can be improved, since user agent can be spoofed
        const ip = req.ip || req.connection.remoteAddress || 'unknown';
        const userAgent = req.get('User-Agent') || 'unknown';
        return `${ip}:${userAgent}`;
    }

    public checkLimit(req: any): { allowed: boolean; remaining: number; resetTime: number } {
        const key = this.getKey(req);
        const now = Date.now();

        if (!this.store[key] || this.store[key].resetTime < now) {
            // Reset or create new entry
            this.store[key] = {
                count: 1,
                resetTime: now + this.config.windowMs
            };
            return {
                allowed: true,
                remaining: this.config.maxRequests - 1,
                resetTime: this.store[key].resetTime
            };
        }

        if (this.store[key].count >= this.config.maxRequests) {
            // Rate limit exceeded
            this.logger.warn('Rate limit exceeded', {
                key,
                count: this.store[key].count,
                resetTime: this.store[key].resetTime
            });

            return {
                allowed: false,
                remaining: 0,
                resetTime: this.store[key].resetTime
            };
        }

        // Increment count
        this.store[key].count++;

        return {
            allowed: true,
            remaining: this.config.maxRequests - this.store[key].count,
            resetTime: this.store[key].resetTime
        };
    }
}

/**
 * Rate limiting middleware factory
 */
export function createRateLimitMiddleware(config: RateLimitConfig): RequestHandler {
    const limiter = new RateLimiter(config);

    return (req, res, next) => {
        const result = limiter.checkLimit(req);

        if (!result.allowed) {
            const message = config.message || 'Too many requests, please try again later';
            const statusCode = config.statusCode || 429;

            res.set({
                'X-RateLimit-Limit': config.maxRequests,
                'X-RateLimit-Remaining': result.remaining,
                'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
                'Retry-After': Math.ceil(config.windowMs / 1000)
            });

            return res.status(statusCode).json({
                error: 'Rate limit exceeded',
                message,
                retryAfter: Math.ceil(config.windowMs / 1000)
            });
        }

        // Add rate limit headers to response
        res.set({
            'X-RateLimit-Limit': config.maxRequests,
            'X-RateLimit-Remaining': result.remaining,
            'X-RateLimit-Reset': new Date(result.resetTime).toISOString()
        });

        next();
    };
}

// Pre-configured rate limiters for different endpoints
export const urlShortenerRateLimit = createRateLimitMiddleware({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100, // 100 requests per 15 minutes
    message: 'Too many URL shortening requests, please try again later'
});

export const generalRateLimit = createRateLimitMiddleware({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30, // 30 requests per minute
    message: 'Too many requests, please try again later'
});
