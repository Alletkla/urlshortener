import type { RequestHandler } from 'express';
import type { z, ZodSchema, ZodIssue } from 'zod/v3';
import { ZodError } from 'zod/v3';
import Logger, { type Logger as LoggerType } from '@/loaders/logger.js';

export class ValidationError extends Error {
    constructor(
        message: string,
        public readonly details: Array<{ field: string; message: string }>,
    ) {
        super(message);
        this.name = 'ValidationError';
    }
}


export const Segments = {
    PARAMS: 'params',
    HEADERS: 'headers',
    QUERY: 'query',
    COOKIES: 'cookies',
    SIGNEDCOOKIES: 'signedCookies',
    BODY: 'body',
} as const;
export type Segments = (typeof Segments)[keyof typeof Segments];

// Input generics are used to infer the correct type that objects can have before schema validation, otherwise defaulting to output which causes type errors
type RequestValidation<TParamsOutput, TBodyOutput, TQueryOutput, TParamsInput, TBodyInput, TQueryInput> = {
    params?: ZodSchema<TParamsOutput, z.ZodTypeDef, TParamsInput>;
    query?: ZodSchema<TQueryOutput, z.ZodTypeDef, TQueryInput>;
    body?: ZodSchema<TBodyOutput, z.ZodTypeDef, TBodyInput>;
};

export type RequestValidationSchema = {
    [key in Segments]?: z.ZodType;
};

interface ValidationResult {
    success: boolean;
    errors?: Array<{ field: string; message: string }>;
}

export class RequestValidator {
    private readonly logger: LoggerType;
    private readonly errorStatusCode: number;
    constructor(logger: LoggerType, errorStatusCode = 400) {
        if (!logger) {
            throw new Error('Logger is required');
        }
        if (!errorStatusCode) {
            throw new Error('Error status code is required');
        }
        this.logger = logger;
        this.errorStatusCode = errorStatusCode;
    }

    public validateSegment(schema: z.ZodType | undefined, data: unknown, segmentName: string): ValidationResult {
        if (!schema) {
            return { success: true };
        }

        try {
            schema.parse(data);
            return { success: true };
        } catch (error) {
            if (error instanceof ZodError) {
                const errors = error.errors.map((issue: ZodIssue) => ({
                    field: `${segmentName}.${issue.path.join('.')}`,
                    message: issue.message,
                }));
                return { success: false, errors };
            }
            throw error;
        }
    }

    public getLogger() {
        return this.logger;
    }

    public getErrorStatusCode() {
        return this.errorStatusCode;
    }
}

/**
 * @param schema - The schema to validate the request against
 * @param validator - The validator to use for validation
 * @returns A middleware function that validates the request and updates the request object with the validated data types
 */
export function validate<
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
    TParamsOutput = any,
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
    TBodyOutput = any,
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
    TQueryOutput = any,
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
    TParamsInput = any,
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
    TBodyInput = any,
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
    TQueryInput = any,
>(
    schema: RequestValidation<TParamsOutput, TBodyOutput, TQueryOutput, TParamsInput, TBodyInput, TQueryInput>,
    validator: RequestValidator = new RequestValidator(Logger),
    // biome-ignore lint/suspicious/noExplicitAny: default types matching express request
): RequestHandler<TParamsOutput, any, TBodyOutput, TQueryOutput> {
    return (req, res, next) => {
        try {
            const segments = [
                { schema: schema.params, data: req.params, name: Segments.PARAMS },
                { schema: schema.body, data: req.body, name: Segments.BODY },
                { schema: schema.query, data: req.query, name: Segments.QUERY },
            ];

            const errors: Array<{ field: string; message: string }> = [];

            for (const segment of segments) {
                const result = validator.validateSegment(segment.schema, segment.data, segment.name);
                if (!result.success && result.errors) {
                    errors.push(...result.errors);
                }
            }

            if (errors.length > 0) {
                throw new ValidationError('Validation failed', errors);
            }

            return next();
        } catch (error) {
            if (error instanceof ValidationError) {
                validator.getLogger().warn('Validation error', { errors: error.details });
                return res.status(validator.getErrorStatusCode()).json({
                    error: error.message,
                    details: error.details,
                });
            }
            validator.getLogger().error('Unexpected error during validation', { error });
            return next(error);
        }
    };
}
