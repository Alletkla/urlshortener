/**
 * Security configuration for URL sanitization and validation
 */

/**
 * Dangerous protocols that should be blocked
 */
export const dangerousProtocols = [
    'javascript:', 'data:', 'vbscript:', 'file:', 'about:',
    'chrome:', 'chrome-extension:', 'moz-extension:'
];

/**
 * Localhost and private IP patterns that should be blocked
 */
export const localhostPatterns: (string | RegExp)[] = [
    'localhost',
    '127.0.0.1',
    '::1',
    // Private IP ranges https://en.wikipedia.org/wiki/Private_network
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^fc00:/,
    /^fe80:/
];

/**
 * Suspicious URL patterns that indicate potential XSS or injection attacks
 */
export const suspiciousPatterns = [
    /javascript:/i,
    /data:text\/html/i,
    /vbscript:/i,
    /on\w+\s*=/i, // Event handlers
    /<script/i,
    /<\/script/i,
    /<iframe/i,
    /<\/iframe/i,
    /<object/i,
    /<\/object/i,
    /<embed/i,
    /<\/embed/i
];

/**
 * CORS configuration
 */
export const corsConfig = {
    allowedOrigins: [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://yourdomain.com' // Replace with your actual domain
    ],
    allowedMethods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

/**
 * Security configuration object
 */
export const securityConfig = {
    dangerousProtocols,
    localhostPatterns,
    suspiciousPatterns,
    cors: corsConfig
};
