export class ApiError extends Error {
  public status: number;
  public code: string;
  public details?: unknown;

  constructor(status: number, message: string, code = 'UNKNOWN_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }

  public static classify(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    // DOM Abort (fetch) -> DOMException in browsers
    try {
      if (typeof DOMException !== 'undefined' && error instanceof DOMException && error.name === 'AbortError') {
        return new ApiError(499, 'The request was canceled.', 'REQUEST_CANCELED');
      }
    } catch (_) {
      // DOMException may be undefined in Node; ignore
    }

    if (error instanceof TypeError && typeof error.message === 'string' && error.message.includes('fetch')) {
      return new ApiError(0, 'Network connection failed. Please check your internet connection.', 'NETWORK_ERROR');
    }

    if (typeof error === 'object' && error !== null && 'response' in error) {
      const err = error as any;
      const status = err.response?.status ?? 500;
      const message = err.response?.data?.message || 'An unexpected API error occurred.';
      const code = err.response?.data?.code || `HTTP_${status}`;
      const details = err.response?.data?.details;
      return new ApiError(status, message, code, details);
    }

    if (error instanceof Error) {
      return new ApiError(500, error.message, 'INTERNAL_ERROR');
    }

    return new ApiError(500, String(error), 'UNKNOWN_ERROR');
  }
}

export default ApiError;
