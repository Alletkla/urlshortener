import z from "zod";
import { securityConfig } from "./security";

// Set the NODE_ENV to 'development' by default
process.env.NODE_ENV = process.env.NODE_ENV || 'development';


const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
    PORT: z.number().default(3000),
    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly']).default('info'),
});

const env = envSchema.parse(process.env);

export const config = {
    env: env.NODE_ENV,
    port: parseInt(process.env.PORT || '3000', 10),
    logs: {
        level: process.env.LOG_LEVEL || 'silly',
    },
    api: {
        prefix: '/api',
    },
    security: securityConfig,
};