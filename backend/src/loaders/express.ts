import express, { type Request, type Response, type NextFunction } from 'express';
import { routes } from '@/api';
import { config } from '@/config';
import { securityMiddleware } from '@/api/middlware/security.js';
import Logger from '@/loaders/logger.js';

export default ({ app }: { app: express.Application }) => {
    /**
     * Health Check endpoints
     * are placed here as part of fundamental infrastructure
     */
    app.get('/status', (_req, res) => {
        res.status(200).end();
    });
    app.head('/status', (_req, res) => {
        res.status(200).end();
    });

    // Useful if you're behind a reverse proxy (Heroku, Bluemix, AWS ELB, Nginx, etc)
    app.enable('trust proxy');

    // Apply security middleware before other middleware
    Logger.info('Applying security middleware');
    securityMiddleware.forEach(middleware => {
        app.use(middleware);
    });

    // Transforms the raw string of req.body into json
    app.use(express.json({ limit: '1mb' })); // Add size limit

    // Parse URL-encoded bodies
    app.use(express.urlencoded({ extended: true, limit: '1mb' }));

    // Load API routes
    app.use(config.api.prefix, routes());

    /// catch 404 and forward to error handler
    app.use((req, _res, next) => {
        Logger.warn('Route not found', {
            method: req.method,
            url: req.url,
            ip: req.ip
        });

        const err = new Error('Not Found');
        (err as { status?: number }).status = 404;
        next(err);
    });

    /// error handlers
    app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
        let status = 500;
        let message = 'Internal Server Error';

        if (err instanceof Error) {
            message = err.message;
            if ('status' in err && typeof err.status === 'number') {
                status = err.status;
            }
        }

        // Log errors with context
        Logger.error('Unhandled error', {
            error: err,
            method: req.method,
            url: req.url,
            ip: req.ip,
            userAgent: req.get('User-Agent')
        });

        // Don't expose internal errors to client in production
        const isDevelopment = process.env.NODE_ENV === 'development';
        const errorResponse = {
            errors: {
                message: isDevelopment ? message : 'Internal Server Error',
                ...(isDevelopment && { stack: err instanceof Error ? err.stack : undefined })
            },
        };

        res.status(status).json(errorResponse);
    });
};