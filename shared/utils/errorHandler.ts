// Client-side error handler for Next.js applications
// Handles axios/fetch errors and provides consistent error formatting

export interface ApiErrorData {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

export class ApiError extends Error {
  status?: number;
  code?: string;
  details?: any;
  response?: any;

  constructor(
    message: string,
    status?: number,
    code?: string,
    details?: any,
    response?: any
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.response = response;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }
}

export class ErrorHandler {
  /**
   * Handles axios/fetch errors and converts them to ApiError instances
   */
  static handle(error: any): ApiError {
    // Axios error structure
    if (error?.response) {
      const response = error.response;
      const data = response.data || {};
      
      // Extract error information from response
      const message =
        data.message ||
        data.error?.message ||
        data.error ||
        response.statusText ||
        "An error occurred";

      const status = response.status;
      const code = data.code || data.error?.code || `HTTP_${status}`;
      const details = data.details || data.error?.details;

      return new ApiError(message, status, code, details, response);
    }

    // Network error (no response)
    if (error?.request && !error?.response) {
      return new ApiError(
        "Network error. Please check your connection.",
        0,
        "NETWORK_ERROR"
      );
    }

    // Already an ApiError
    if (error instanceof ApiError) {
      return error;
    }

    // Standard Error object
    if (error instanceof Error) {
      return new ApiError(
        error.message || "An unexpected error occurred",
        undefined,
        "UNKNOWN_ERROR"
      );
    }

    // Unknown error type
    return new ApiError(
      "An unexpected error occurred",
      undefined,
      "UNKNOWN_ERROR",
      error
    );
  }

  /**
   * Checks if an error is authentication-related (401, 403)
   */
  static isAuthError(error: ApiError | any): boolean {
    if (!error) return false;

    // If it's an ApiError instance
    if (error instanceof ApiError) {
      return error.status === 401 || error.status === 403;
    }

    // If it has a status property
    if (error.status) {
      return error.status === 401 || error.status === 403;
    }

    // Check for auth-related error codes
    const code = error.code || error.error?.code || "";
    return (
      code.includes("AUTH") ||
      code.includes("UNAUTHORIZED") ||
      code.includes("FORBIDDEN") ||
      code.includes("TOKEN") ||
      code.includes("INVALID_TOKEN") ||
      code.includes("TOKEN_EXPIRED")
    );
  }

  /**
   * Checks if an error is a network error
   */
  static isNetworkError(error: ApiError | any): boolean {
    if (!error) return false;

    if (error instanceof ApiError) {
      return error.status === 0 || error.code === "NETWORK_ERROR";
    }

    return error.status === 0 || error.code === "NETWORK_ERROR";
  }

  /**
   * Checks if an error is a validation error (400)
   */
  static isValidationError(error: ApiError | any): boolean {
    if (!error) return false;

    if (error instanceof ApiError) {
      return error.status === 400;
    }

    return error.status === 400 || error.code?.includes("VALIDATION");
  }
}

