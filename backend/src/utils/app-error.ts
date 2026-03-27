const STATUS_DEFAULTS: Record <number, {type: string, title: string}> = {
    400: { type: 'bad_request', title: 'Bad Request' },
    401: { type: 'unauthorized', title: 'Unauthorized' },
    403: { type: 'forbidden', title: 'Forbidden' },
    404: { type: 'not_found', title: 'Not Found' },
    409: { type: 'conflict', title: 'Conflict' },
    500: { type: 'internal_server_error', title: 'Internal Server Error' },
    503: { type: 'service_unavailable', title: 'Service Unavailable' },
};

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly type: string;
    public readonly title: string;

    constructor(message: string, statusCode: number, type?: string, title?: string) {
        super(message);
        this.statusCode = statusCode;
        
        const defaults = STATUS_DEFAULTS[statusCode] ?? {
            type: 'internal_server_error',
            title: 'Internal Server Error',
        }

        this.type = type ?? defaults.type;
        this.title = title ?? defaults.title;

        Object.setPrototypeOf(this, AppError.prototype);
    }
}