import type { Router } from "express";
import UrlShortener, { urlSchema, shortUrlSchema } from "../../service/url-shortener";
import Logger from "@/loaders/logger";
import { validate } from "../middlware/validate";
import { urlShortenerRateLimit, generalRateLimit } from "../middlware/rate-limit";
import z from "zod/v3";

export const crudRoutes = (app: Router) => {
    Logger.verbose('Initializing shortlinks routes');
    const urlShortener = new UrlShortener(Logger);

    // GET route with enhanced validation and rate limiting
    app.get('/:shortUrl',
        generalRateLimit,
        validate({
            params: z.object({
                shortUrl: shortUrlSchema,
            }),
        }),
        async (req, res) => {
            try {
                const fullUrl = await urlShortener.getUrl(req.params.shortUrl);
                if (!fullUrl) {
                    return res.status(404).json({
                        error: 'Short URL not found',
                        details: 'The requested short URL does not exist'
                    });
                }
                res.send({ success: true, data: { fullUrl } });
            } catch (error) {
                Logger.error('Error retrieving URL', { error, shortUrl: req.params.shortUrl });
                res.status(500).json({
                    error: 'Internal server error',
                    details: 'Failed to retrieve the URL'
                });
            }
        }
    );

    // POST route with enhanced validation and rate limiting
    app.post('/',
        urlShortenerRateLimit,
        validate({
            body: z.object({
                url: urlSchema,
            }),
        }),
        async (req, res) => {
            try {
                const shortUrl = await urlShortener.shortenUrl(req.body.url);
                res.status(201).json({
                    success: true,
                    data: {
                        shortUrl,
                        originalUrl: req.body.url
                    }
                });
            } catch (error) {
                Logger.error('Error shortening URL', { error, url: req.body.url });

                // Handle specific error types
                if (error instanceof Error) {
                    if (error.message.includes('malicious')) {
                        return res.status(400).json({
                            error: 'Invalid URL',
                            details: error.message
                        });
                    }
                }

                res.status(500).json({
                    error: 'Internal server error',
                    details: 'Failed to create short URL'
                });
            }
        }
    );

    // GET route for statistics (optional, for monitoring)
    app.get('/stats', generalRateLimit, async (_req, res) => {
        try {
            const stats = urlShortener.getStats();
            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            Logger.error('Error getting stats', { error });
            res.status(500).json({
                error: 'Internal server error',
                details: 'Failed to retrieve statistics'
            });
        }
    });
}