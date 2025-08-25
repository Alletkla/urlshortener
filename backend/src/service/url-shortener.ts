import type { Logger } from "@/loaders/logger";
import { z } from "zod/v3";
import crypto from "node:crypto";
import { sanitizeUrl, sanitizeShortUrl, isMaliciousUrl } from "../utils/sanitizer.js";

// Enhanced URL schema with sanitization and security checks
export const urlSchema = z
    .string()
    .min(1, "URL cannot be empty")
    .max(2048, "URL is too long")
    .url("Invalid URL format")
    .refine((url) => {
        // Check for malicious URLs
        if (isMaliciousUrl(url)) {
            return false;
        }
        return true;
    }, "URL contains blocked protocols or local addresses")
    .transform((url) => {
        // Sanitize and normalize the URL
        return sanitizeUrl(url);
    });

// Schema for short URL validation
export const shortUrlSchema = z
    .string()
    .min(1, "Short URL cannot be empty")
    .max(11, "Short URL is too long")
    .regex(/^[0-9a-zA-Z]+$/, "Short URL can only contain base62 characters (0-9, a-z, A-Z)")
    .transform((shortUrl) => {
        // Sanitize the short URL
        return sanitizeShortUrl(shortUrl);
    });

class UrlShortener {
    #Logger: Logger;
    #urls: Map<string, string> = new Map(); // Simple in-memory storage for demo

    constructor(logger: Logger) {
        this.#Logger = logger;
    }

    public shortenUrl(fullUrl: string): string {
        try {
            const sanitizedUrl = urlSchema.parse(fullUrl);

            this.#Logger.verbose('Shortening URL %s', {
                originalUrl: fullUrl,
                sanitizedUrl: sanitizedUrl
            });

            // Generate a short URL (simple hash for demo)
            const shortUrl = this.generateShortUrl(sanitizedUrl);

            // Store the mapping
            this.#urls.set(shortUrl, sanitizedUrl);

            this.#Logger.info('URL shortened successfully', {
                shortUrl,
                originalUrl: sanitizedUrl
            });

            return shortUrl;
        } catch (error) {
            this.#Logger.error('Error shortening URL', { error, url: fullUrl });
            throw error;
        }
    }

    public getUrl(shortUrl: string): string | null {
        try {
            const sanitizedShortUrl = shortUrlSchema.parse(shortUrl);

            this.#Logger.verbose('Getting URL for short URL %s', {
                originalShortUrl: shortUrl,
                sanitizedShortUrl
            });

            // Retrieve the full URL
            const fullUrl = this.#urls.get(sanitizedShortUrl);

            if (!fullUrl) {
                this.#Logger.warn('Short URL not found', { shortUrl: sanitizedShortUrl });
                return null;
            }

            this.#Logger.info('URL retrieved successfully', {
                shortUrl: sanitizedShortUrl,
                fullUrl
            });

            return fullUrl;
        } catch (error) {
            this.#Logger.error('Error retrieving URL', { error, shortUrl });
            throw error;
        }
    }

    private generateShortUrl(fullUrl: string): string {
        const hash = crypto.createHash('sha256').update(fullUrl).digest('hex');

        // Convert hex hash to base62 and take first 6 characters
        const shortUrl = this.hexToBase62(hash).substring(0, 6);

        // Ensure uniqueness (simple collision handling)
        let finalShortUrl = shortUrl;
        let counter = 1;
        while (this.#urls.has(finalShortUrl)) {
            finalShortUrl = `${shortUrl}${this.numberToBase62(counter)}`;
            counter++;
        }

        return finalShortUrl;
    }

    /**
     * Converts a hex string to base62 string (0-9, a-z, A-Z)
     */
    private hexToBase62(hex: string): string {
        const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

        // Convert hex (prepend 0x) to decimal (BigInt to handle large numbers)
        const decimal = BigInt(`0x${hex}`);

        if (decimal === 0n) return '0';

        let result = '';
        let num = decimal;

        while (num > 0n) {
            result = chars[Number(num % 62n)] + result;
            num = num / 62n;
        }

        return result;
    }

    /**
     * Converts a number to base62 string (0-9, a-z, A-Z)
     */
    private numberToBase62(num: number): string {
        const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let result = '';

        if (num === 0) return '0';

        while (num > 0) {
            result = chars[num % 62] + result;
            num = Math.floor(num / 62);
        }

        return result;
    }

    // Method to get statistics (useful for monitoring)
    public getStats(): { totalUrls: number; urls: Array<{ shortUrl: string; fullUrl: string }> } {
        const urls = Array.from(this.#urls.entries()).map(([shortUrl, fullUrl]) => ({
            shortUrl,
            fullUrl
        }));

        return {
            totalUrls: urls.length,
            urls
        };
    }
}

export default UrlShortener;