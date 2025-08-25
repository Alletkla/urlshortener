/**
 * Input sanitization utilities for the URL shortener service
 */

import { config } from '../config';

/**
 * Sanitizes and normalizes URLs
 */
export function sanitizeUrl(url: string): string {
    // Remove leading/trailing whitespace
    let sanitized = url.trim();

    // Remove null bytes and other control characters
    // biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are not allowed
    sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, '');

    // Ensure protocol is present
    if (!sanitized.match(/^https?:\/\//)) {
        sanitized = `https://${sanitized}`;
    }

    // Normalize the URL
    try {
        const parsed = new URL(sanitized);

        // Force HTTPS for security
        parsed.protocol = 'https:';

        // Remove trailing slash from pathname (except root)
        if (parsed.pathname.endsWith('/') && parsed.pathname !== '/') {
            parsed.pathname = parsed.pathname.slice(0, -1);
        }

        // Remove default ports
        if (parsed.port === '443' || parsed.port === '80') {
            parsed.port = '';
        }

        return parsed.toString().replace(/\/$/, '');
    } catch {
        // If URL normalization fails, return the sanitized input
        return sanitized;
    }
}

/**
 * Sanitizes short URL identifiers
 */
export function sanitizeShortUrl(shortUrl: string): string {
    // Remove leading/trailing whitespace
    let sanitized = shortUrl.trim();

    // Remove any non-base62 characters (only allow 0-9, a-z, A-Z)
    sanitized = sanitized.replace(/[^0-9a-zA-Z]/g, '');

    return sanitized;
}

/**
 * Checks if a URL is potentially malicious
 */
export function isMaliciousUrl(url: string): boolean {
    try {
        const parsed = new URL(url);

        // Block dangerous protocols
        if (config.security.dangerousProtocols.includes(parsed.protocol.toLowerCase())) {
            return true;
        }

        // Block localhost and private IP ranges
        for (const pattern of config.security.localhostPatterns) {
            if (typeof pattern === 'string') {
                if (parsed.hostname === pattern) return true;
            } else if (pattern.test(parsed.hostname)) {
                return true;
            }
        }

        // Block URLs with suspicious patterns
        for (const pattern of config.security.suspiciousPatterns) {
            if (pattern.test(url)) {
                return true;
            }
        }

        return false;
    } catch {
        return true; // Invalid URLs are considered suspicious
    }
}

/**
 * Sanitizes user input for logging (removes sensitive data)
 */
export function sanitizeForLogging(input: string): string {
    // Remove potential sensitive information
    // none exhaustive, but enough for demo
    return input
        .replace(/password[=:]\s*\S+/gi, 'password=***')
        .replace(/token[=:]\s*\S+/gi, 'token=***')
        .replace(/key[=:]\s*\S+/gi, 'key=***')
        .replace(/secret[=:]\s*\S+/gi, 'secret=***');
}
