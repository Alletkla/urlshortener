import winston from 'winston';
import { config } from '@/config';

export interface LeveledLogMethod {
    (message: string, ...meta: any[]): Logger;
    (message: any): Logger;
}

export interface Logger {
    error: LeveledLogMethod;
    warn: LeveledLogMethod;
    info: LeveledLogMethod;
    http: LeveledLogMethod;
    verbose: LeveledLogMethod;
    debug: LeveledLogMethod;
    silly: LeveledLogMethod;
}

const transports = [];
if (process.env.NODE_ENV !== 'development') {
    transports.push(
        new winston.transports.Console()
    )
} else {
    transports.push(
        new winston.transports.Console({
            //overrides the default format
            format: winston.format.combine(
                winston.format.cli(),
                winston.format.splat(),
            )
        })
    )
}

/**
 * Singleton logger instance.
 * Node.js module caching ensures only one instance exists across the application.
 */
const LoggerInstance = winston.createLogger({
    level: config.logs.level,
    levels: winston.config.npm.levels,
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json() // JSON output important for log aggregation / machine readability
    ),
    transports
});

export default LoggerInstance;