import type { RequestHandler } from 'express';
import cors from 'cors';
import { config } from '../../config';

/**
 * Security middleware that adds security headers and protects against common attacks
 */
export const securityHeaders: RequestHandler = (_req, res, next) => {
    // Security Headers
    res.set({
        // Prevent clickjacking
        'X-Frame-Options': 'DENY',

        // Prevent MIME type sniffing
        'X-Content-Type-Options': 'nosniff',

        // Enable XSS protection
        'X-XSS-Protection': '1; mode=block',

        // Referrer policy
        'Referrer-Policy': 'strict-origin-when-cross-origin',

        // Content Security Policy
        'Content-Security-Policy': [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self'",
            "connect-src 'self'",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ].join('; '),

        // Permissions Policy
        'Permissions-Policy': [
            'geolocation=()',
            'microphone=()',
            'camera=()',
            'payment=()',
            'usb=()',
            'magnetometer=()',
            'gyroscope=()',
            'accelerometer=()'
        ].join(', '),

        // Strict Transport Security (HTTPS only)
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload'
    });

    next();
};

/**
 * CORS configuration middleware
 */
export const corsConfig: RequestHandler = (req, _res, next) => {
    // Create CORS middleware with proper configuration
    const corsMiddleware = cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (like mobile apps, curl requests, or server-to-server calls)
            if (!origin) {
                return callback(null, true);
            }

            if (config.security.cors.allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                // Log blocked origins for security monitoring
                console.warn(`CORS blocked origin: ${origin}`);
                callback(new Error(`Origin ${origin} not allowed by CORS policy`));
            }
        },
        methods: config.security.cors.allowedMethods,
        allowedHeaders: config.security.cors.allowedHeaders,
        credentials: config.security.cors.credentials,
    });

    // Apply the CORS middleware
    return corsMiddleware(req, _res, next);
};

/**
 * Request size limiting middleware
 */
export const requestSizeLimit: RequestHandler = (req, res, next) => {
    const contentLength = parseInt(req.headers['content-length'] || '0');
    const maxSize = 1024 * 1024; // 1MB limit

    if (contentLength > maxSize) {
        return res.status(413).json({
            error: 'Request too large',
            details: 'Request body exceeds 1MB limit'
        });
    }

    next();
};

/**
 * Input sanitization middleware for query parameters
 */
export const sanitizeQuery: RequestHandler = (req, _res, next) => {
    // Sanitize query parameters
    if (req.query) {
        for (const key in req.query) {
            if (typeof req.query[key] === 'string') {
                // Remove potentially dangerous characters
                req.query[key] = (req.query[key] as string)
                    .replace(/[<>]/g, '') // Remove < and >
                    .replace(/javascript:/gi, '') // Remove javascript: protocol
                    .replace(/data:/gi, '') // Remove data: protocol
                    .trim();
            }
        }
    }

    next();
};

/**
 * Comprehensive security middleware that combines all security features
 */
export const securityMiddleware: RequestHandler[] = [
    securityHeaders,
    corsConfig,
    requestSizeLimit,
    sanitizeQuery
];
