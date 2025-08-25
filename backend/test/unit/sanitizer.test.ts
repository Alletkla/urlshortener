import { describe, it, expect } from 'vitest';
import {
    sanitizeUrl,
    sanitizeShortUrl,
    isMaliciousUrl,
    sanitizeForLogging
} from '../../src/utils/sanitizer.js';

describe('URL Sanitizer', () => {
    describe('sanitizeUrl', () => {
        it('should add https protocol if missing', () => {
            expect(sanitizeUrl('example.com')).toBe('https://example.com');
            expect(sanitizeUrl('www.example.com')).toBe('https://www.example.com');
        });

        it('should preserve existing https protocol', () => {
            expect(sanitizeUrl('https://example.com')).toBe('https://example.com');
        });

        it('should force https protocol', () => {
            expect(sanitizeUrl('http://example.com')).toBe('https://example.com');
        });

        it('should remove trailing slashes', () => {
            expect(sanitizeUrl('https://example.com/path/')).toBe('https://example.com/path');
            expect(sanitizeUrl('https://example.com/')).toBe('https://example.com');
        });

        it('should remove control characters', () => {
            expect(sanitizeUrl('https://example.com\x00')).toBe('https://example.com');
            expect(sanitizeUrl('https://example.com\x1F')).toBe('https://example.com');
        });

        it('should trim whitespace', () => {
            expect(sanitizeUrl('  https://example.com  ')).toBe('https://example.com');
        });
    });

    describe('sanitizeShortUrl', () => {
        it('should allow base62 characters', () => {
            expect(sanitizeShortUrl('abc123')).toBe('abc123');
            expect(sanitizeShortUrl('ABC123')).toBe('ABC123');
            expect(sanitizeShortUrl('123abc')).toBe('123abc');
        });

        it('should remove invalid characters', () => {
            expect(sanitizeShortUrl('abc-123')).toBe('abc123');
            expect(sanitizeShortUrl('abc_123')).toBe('abc123');
            expect(sanitizeShortUrl('abc@123')).toBe('abc123');
            expect(sanitizeShortUrl('abc#123')).toBe('abc123');
            expect(sanitizeShortUrl('abc 123')).toBe('abc123');
        });

        it('should trim whitespace', () => {
            expect(sanitizeShortUrl('  abc123  ')).toBe('abc123');
            expect(sanitizeShortUrl('\tabc123\n')).toBe('abc123');
        });
    });

    describe('isMaliciousUrl', () => {
        it('should detect dangerous protocols', () => {
            expect(isMaliciousUrl('javascript:alert("xss")')).toBe(true);
            expect(isMaliciousUrl('data:text/html,<script>alert("xss")</script>')).toBe(true);
            expect(isMaliciousUrl('vbscript:msgbox("xss")')).toBe(true);
            expect(isMaliciousUrl('file:///etc/passwd')).toBe(true);
        });

        it('should detect localhost addresses', () => {
            expect(isMaliciousUrl('https://localhost')).toBe(true);
            expect(isMaliciousUrl('https://127.0.0.1')).toBe(true);
            expect(isMaliciousUrl('https://::1')).toBe(true);
        });

        it('should detect suspicious patterns', () => {
            expect(isMaliciousUrl('https://example.com?onclick=alert("xss")')).toBe(true);
            expect(isMaliciousUrl('https://example.com?onload=alert("xss")')).toBe(true);
        });

        it('should allow legitimate URLs', () => {
            expect(isMaliciousUrl('https://example.com')).toBe(false);
            expect(isMaliciousUrl('https://www.google.com')).toBe(false);
            expect(isMaliciousUrl('https://api.github.com')).toBe(false);
        });

        it('should handle invalid URLs', () => {
            expect(isMaliciousUrl('not-a-url')).toBe(true);
            expect(isMaliciousUrl('')).toBe(true);
        });
    });

    describe('sanitizeForLogging', () => {
        it('should mask sensitive information', () => {
            expect(sanitizeForLogging('password=secret123')).toBe('password=***');
            expect(sanitizeForLogging('token=abc123')).toBe('token=***');
            expect(sanitizeForLogging('key=xyz789')).toBe('key=***');
            expect(sanitizeForLogging('secret=confidential')).toBe('secret=***');
        });

        it('should handle different separators', () => {
            expect(sanitizeForLogging('password:secret123')).toBe('password=***');
            expect(sanitizeForLogging('token:abc123')).toBe('token=***');
        });

        it('should preserve non-sensitive information', () => {
            expect(sanitizeForLogging('url=https://example.com')).toBe('url=https://example.com');
            expect(sanitizeForLogging('method=POST')).toBe('method=POST');
        });
    });
});
