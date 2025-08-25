import { describe, it, expect, beforeEach } from 'vitest';
import UrlShortener from '../../src/service/url-shortener.js';
import Logger from '../../src/loaders/logger.js';

describe('UrlShortener', () => {
    let urlShortener: UrlShortener;

    beforeEach(() => {
        urlShortener = new UrlShortener(Logger);
    });

    describe('shortenUrl', () => {
        it('should generate base62 short URLs', () => {
            const url1 = 'https://example.com';
            const url2 = 'https://google.com';

            const shortUrl1 = urlShortener.shortenUrl(url1);
            const shortUrl2 = urlShortener.shortenUrl(url2);

            // Should be 6 characters long (base62)
            expect(shortUrl1).toHaveLength(6);
            expect(shortUrl2).toHaveLength(6);

            // Should only contain base62 characters
            expect(shortUrl1).toMatch(/^[0-9a-zA-Z]+$/);
            expect(shortUrl2).toMatch(/^[0-9a-zA-Z]+$/);

            // Should be different for different URLs
            expect(shortUrl1).not.toBe(shortUrl2);
        });

        it('should handle URL collisions by appending base62 counter', () => {
            const shortUrl = urlShortener.shortenUrl('https://google.com');
            const shortUrl2 = urlShortener.shortenUrl('https://google.com');

            console.log(shortUrl, shortUrl2);

            // Should be longer than 6 characters due to collision handling
            expect(shortUrl.length).toBe(6);
            expect(shortUrl2.length).toBe(7);
            // Should still only contain base62 characters
            expect(shortUrl).toMatch(/^[0-9a-zA-Z]+$/);
            expect(shortUrl2).toMatch(/^[0-9a-zA-Z]+$/);
            expect(shortUrl).not.toBe(shortUrl2);
        });

        it('should normalize and sanitize URLs', () => {
            const url = '  http://example.com/path/  ';
            const shortUrl = urlShortener.shortenUrl(url);

            expect(shortUrl).toHaveLength(6);
            expect(shortUrl).toMatch(/^[0-9a-zA-Z]+$/);
        });
    });

    describe('getUrl', () => {
        it('should retrieve stored URLs', () => {
            const originalUrl = 'https://example.com';
            const shortUrl = urlShortener.shortenUrl(originalUrl);

            const retrievedUrl = urlShortener.getUrl(shortUrl);
            expect(retrievedUrl).toBe(originalUrl);
        });

        it('should return null for non-existent short URLs', () => {
            const result = urlShortener.getUrl('nonexistent');
            expect(result).toBeNull();
        });
    });

    describe('getStats', () => {
        it('should return correct statistics', () => {
            const url1 = 'https://example.com';
            const url2 = 'https://google.com';

            urlShortener.shortenUrl(url1);
            urlShortener.shortenUrl(url2);

            const stats = urlShortener.getStats();

            expect(stats.totalUrls).toBe(2);
            expect(stats.urls).toHaveLength(2);
            expect(stats.urls.every(u => u.shortUrl.match(/^[0-9a-zA-Z]+$/))).toBe(true);
        });
    });
});
