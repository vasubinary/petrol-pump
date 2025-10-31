import { HttpException, HttpStatus } from '@nestjs/common';

export interface ApiErrorResponse {
  success: false;
  message: string;
  status: number;
  code: string;
  details?: any;
  timestamp: string;
  path: string;
}

export class ApiError extends HttpException {
  constructor(
    message: string,
    status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    code?: string,
    details?: any
  ) {
    super(
      {
        success: false,
        message,
        status,
        code: code || `HTTP_${status}`,
        details,
        timestamp: new Date().toISOString(),
      },
      status
    );
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, details?: any) {
    super(message, HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', details);
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(message, HttpStatus.UNAUTHORIZED, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string = 'Access denied') {
    super(message, HttpStatus.FORBIDDEN, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, HttpStatus.NOT_FOUND, 'NOT_FOUND_ERROR');
  }
}

export class ConflictError extends ApiError {
  constructor(message: string = 'Resource already exists') {
    super(message, HttpStatus.CONFLICT, 'CONFLICT_ERROR');
  }
}

export class RateLimitError extends ApiError {
  constructor(message: string = 'Too many requests') {
    super(message, HttpStatus.TOO_MANY_REQUESTS, 'RATE_LIMIT_ERROR');
  }
}

export class ServiceUnavailableError extends ApiError {
  constructor(message: string = 'Service temporarily unavailable') {
    super(message, HttpStatus.SERVICE_UNAVAILABLE, 'SERVICE_UNAVAILABLE_ERROR');
  }
}

// Global error handler
export function createErrorResponse(
  error: any,
  request: any
): ApiErrorResponse {
  let status = HttpStatus.INTERNAL_SERVER_ERROR;
  let message = 'Internal server error';
  let code = 'INTERNAL_SERVER_ERROR';
  let details: any = undefined;

  if (error instanceof ApiError) {
    status = error.getStatus();
    const errorResponse = error.getResponse() as any;
    message = errorResponse.message;
    code = errorResponse.code;
    details = errorResponse.details;
  } else if (error instanceof HttpException) {
    status = error.getStatus();
    message = error.message;
    code = `HTTP_${status}`;
  } else if (error.name === 'ValidationError') {
    status = HttpStatus.BAD_REQUEST;
    message = 'Validation error';
    code = 'VALIDATION_ERROR';
    details = error.details || error.message;
  } else if (error.name === 'CastError') {
    status = HttpStatus.BAD_REQUEST;
    message = 'Invalid data format';
    code = 'INVALID_FORMAT_ERROR';
  } else if (error.code === 11000) {
    status = HttpStatus.CONFLICT;
    message = 'Resource already exists';
    code = 'DUPLICATE_ERROR';
  } else if (error.name === 'JsonWebTokenError') {
    status = HttpStatus.UNAUTHORIZED;
    message = 'Invalid token';
    code = 'INVALID_TOKEN_ERROR';
  } else if (error.name === 'TokenExpiredError') {
    status = HttpStatus.UNAUTHORIZED;
    message = 'Token expired';
    code = 'TOKEN_EXPIRED_ERROR';
  }

  return {
    success: false,
    message,
    status,
    code,
    details,
    timestamp: new Date().toISOString(),
    path: request?.url || 'unknown'
  };
}
