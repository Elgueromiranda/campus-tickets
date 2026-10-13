import axios, { type InternalAxiosRequestConfig } from 'axios';

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'canceled';

export interface ApiErrorDetails {
  [field: string]: string[] | string;
}

export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  code?: string;
  details?: ApiErrorDetails;
  requestId?: string;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options?: {
      status?: number;
      code?: string;
      details?: ApiErrorDetails;
      requestId?: string;
    }
  ) {
    super(message);
    this.kind = kind;
    this.status = options?.status;
    this.code = options?.code;
    this.details = options?.details;
    this.requestId = options?.requestId;
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    Accept: 'application/json',
  },
});

// Request interceptor: adds X-Request-Id
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const requestId = crypto.randomUUID();
  config.headers.set('X-Request-Id', requestId);
  return config;
});

export function toApiError(error: unknown): ApiError {
  if (axios.isCancel(error)) {
    return new ApiError('canceled', '');
  }

  if (axios.isAxiosError(error)) {
    const requestId = error.response?.headers?.['x-request-id'];

    if (!error.response) {
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        return new ApiError('timeout', 'Request timed out. Please try again.', { requestId });
      }
      return new ApiError('network', "can't reach the server", { requestId });
    }

    const status = error.response.status;
    const data = error.response.data as any;
    const message = data?.message || data?.error || error.message;
    const details = data?.errors || data?.details;

    return new ApiError('http', message, {
      status,
      code: data?.code,
      details,
      requestId,
    });
  }

  return new ApiError('http', error instanceof Error ? error.message : 'An unexpected error occurred.');
}

// --- Types ---

export interface Ticket {
  id?: string | number;
  ticket_id: string;
  zone: string;
  category: string;
  priority: string;
  opened_on: string;
  closed_on: string | null;
  estimated_hours: number | null;
  summary: string;
}

export interface SummaryMetrics {
  matching: number;
  open_tickets: number;
  overdue_tickets: number;
  estimated_hours: number;
  summary: string;
}

export interface SummaryResponse {
  asOf: string;
  filters: Record<string, string>;
  metrics: SummaryMetrics;
  byZone: {
    North: SummaryMetrics;
    Central: SummaryMetrics;
    South: SummaryMetrics;
    [key: string]: SummaryMetrics;
  };
}

export interface TicketListResponse {
  items: Ticket[];
  page: number;
  pageSize: number;
  matchingCount: number;
  totalPages: number;
}

// --- Validators ---

function validateTicket(t: any): Ticket {
  let hours = t.estimated_hours;
  
  if (hours !== null && hours !== undefined && hours !== '') {
    if (typeof hours === 'string' && !isNaN(Number(hours))) {
      hours = Number(hours);
    } else if (typeof hours !== 'number') {
      throw new Error('Validation Error: estimated_hours must be a number or null');
    }
  } else {
    hours = null;
  }

  return {
    ...t,
    estimated_hours: hours,
  } as Ticket;
}

function validateSummary(data: any): SummaryResponse {
  if (!data || !data.byZone || !data.byZone.North || !data.byZone.Central || !data.byZone.South) {
    throw new Error('Validation Error: Summary byZone must contain North, Central, and South zones');
  }
  return data as SummaryResponse;
}

// --- Endpoint Functions (One per endpoint, using params & signals) ---

export async function listTickets(query: Record<string, any>, signal?: AbortSignal): Promise<TicketListResponse> {
  try {
    const response = await apiClient.get('/api/tickets', { params: query, signal });
    const rawItems = response.data.items || [];
    const items = Array.isArray(rawItems) ? rawItems.map(validateTicket) : [];
    return {
      items,
      page: response.data.page || 1,
      pageSize: response.data.pageSize || 50,
      matchingCount: response.data.matchingCount || 0,
      totalPages: response.data.totalPages || 1,
    };
  } catch (err) {
    throw toApiError(err);
  }
}

export async function getSummary(filters: Record<string, any>, signal?: AbortSignal): Promise<SummaryResponse> {
  try {
    const response = await apiClient.get('/api/summary', { params: filters, signal });
    return validateSummary(response.data);
  } catch (err) {
    throw toApiError(err);
  }
}

export async function getTicket(id: string | number, signal?: AbortSignal): Promise<Ticket> {
  try {
    const response = await apiClient.get(`/api/tickets/${id}`, { signal });
    return validateTicket(response.data);
  } catch (err) {
    throw toApiError(err);
  }
}

export async function createTicket(payload: Partial<Ticket>, signal?: AbortSignal): Promise<{ ticket: Ticket | null; location: string | null }> {
  try {
    const response = await apiClient.post('/api/tickets', payload, { signal });
    const location = response.headers['location'] || null;

    // Safely handle 204 No Content or empty responses (e.g. store initialization/seeding)
    if (response.status === 204 || !response.data || (typeof response.data === 'string' && response.data.trim() === '')) {
      return { ticket: null, location };
    }

    const rawTicket = response.data.tickets?.[0] || response.data.ticket || response.data;
    if (!rawTicket) {
      return { ticket: null, location };
    }

    const ticket = validateTicket(rawTicket);
    return { ticket, location };
  } catch (err) {
    throw toApiError(err);
  }
}

export async function initializeServerStore(signal?: AbortSignal): Promise<void> {
  try {
    await createTicket({}, signal);
  } catch (err) {
    throw toApiError(err);
  }
}

export async function updateTicket(id: string | number, payload: Partial<Ticket>, signal?: AbortSignal): Promise<Ticket> {
  try {
    const response = await apiClient.patch(`/api/tickets/${id}`, { ticket: payload }, { signal });
    return validateTicket(response.data);
  } catch (err) {
    throw toApiError(err);
  }
}

export async function deleteTicket(id: string | number, signal?: AbortSignal): Promise<void> {
  try {
    await apiClient.delete(`/api/tickets/${id}`, { signal });
  } catch (err) {
    throw toApiError(err);
  }
}

export async function checkHealth(signal?: AbortSignal): Promise<any> {
  try {
    const response = await apiClient.get('/api/healthz', { signal });
    return response.data;
  } catch (err) {
    throw toApiError(err);
  }
}

export default apiClient;