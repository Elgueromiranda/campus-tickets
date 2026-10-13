import { describe, it, expect } from 'vitest';
import { ApiError } from '../ApiError';

describe('ApiError Classification', () => {
  it('should return the same ApiError if already an instance of ApiError', () => {
    const original = new ApiError(400, 'Bad Request', 'BAD_REQUEST');
    const classified = ApiError.classify(original);
    expect(classified).toBe(original);
    expect(classified.status).toBe(400);
    expect(classified.code).toBe('BAD_REQUEST');
  });

  it('should classify Axios errors with response data correctly', () => {
    const axiosError = {
      response: {
        status: 422,
        data: {
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: { email: ['is invalid'] }
        }
      }
    };

    const classified = ApiError.classify(axiosError);
    expect(classified).toBeInstanceOf(ApiError);
    expect(classified.status).toBe(422);
    expect(classified.message).toBe('Validation failed');
    expect(classified.code).toBe('VALIDATION_ERROR');
    expect(classified.details).toEqual({ email: ['is invalid'] });
  });

  it('should classify AbortError (canceled request) correctly', () => {
    const abortError = typeof DOMException !== 'undefined'
      ? new DOMException('The operation was aborted.', 'AbortError')
      : { name: 'AbortError', message: 'The operation was aborted.' } as any;

    const classified = ApiError.classify(abortError as any);

    expect(classified.status).toBe(499);
    expect(classified.code).toBe('REQUEST_CANCELED');
    expect(classified.message).toBe('The request was canceled.');
  });

  it('should classify standard JavaScript Errors as 500', () => {
    const standardError = new Error('Something went completely wrong');
    const classified = ApiError.classify(standardError);

    expect(classified.status).toBe(500);
    expect(classified.code).toBe('INTERNAL_ERROR');
    expect(classified.message).toBe('Something went completely wrong');
  });

  it('should fallback gracefully for unknown thrown primitives', () => {
    const classified = ApiError.classify('Raw string error');

    expect(classified.status).toBe(500);
    expect(classified.code).toBe('UNKNOWN_ERROR');
    expect(classified.message).toBe('Raw string error');
  });
});
