export interface PaginationParams {
  /** Pagination step, 1-based (default: 1) */
  step?: number;
  /** Items per page (default: 20, documented max: 100) */
  limit?: number;
}

/**
 * The documented Crewhu list-response envelope:
 * { "_links": {...}, "start", "limit", "size", "total", "results": [...] }
 */
export interface ListEnvelope<T> {
  _links?: {
    base?: string;
    self?: string;
    prev?: string;
    next?: string;
  };
  start?: number;
  limit?: number;
  size?: number;
  total?: number;
  results?: T[];
}

export interface PaginatedResponse<T> {
  /** Items for this page */
  items: T[];
  /** 1-based step this page represents */
  step: number;
  /** Page size that was applied */
  limit: number;
  /** Number of items in this page */
  size: number;
  /** Total records across all pages */
  total: number;
  /** Whether another page exists (from the envelope's _links.next) */
  hasMore: boolean;
  /** Step value for the next page, when hasMore */
  nextStep?: number | undefined;
}

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

/**
 * Build step/limit query parameters. Limit is clamped to the documented
 * max of 100; step is 1-based.
 */
export function buildPaginationParams(params?: PaginationParams): Record<string, string> {
  const queryParams: Record<string, string> = {};

  if (params?.step !== undefined) {
    queryParams.step = Math.max(1, params.step).toString();
  }
  if (params?.limit !== undefined) {
    queryParams.limit = Math.min(Math.max(1, params.limit), MAX_LIMIT).toString();
  }

  return queryParams;
}

/**
 * Serialize filter fields into the single `query` JSON parameter the API
 * expects (e.g. ?query={"inactive":true,"_updated_at":{"$gte":"..."}}).
 * Undefined values are dropped; returns {} when there is nothing to filter.
 */
export function buildQueryParam(
  filters: Record<string, unknown>
): Record<string, string> {
  const entries = Object.entries(filters).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return {};
  return { query: JSON.stringify(Object.fromEntries(entries)) };
}

/**
 * Parse a list response into a PaginatedResponse. Handles the documented
 * envelope, and tolerates a bare array for robustness.
 */
export function parseListResponse<T>(
  body: unknown,
  requestedStep = 1,
  requestedLimit = DEFAULT_LIMIT
): PaginatedResponse<T> {
  if (Array.isArray(body)) {
    return {
      items: body as T[],
      step: requestedStep,
      limit: requestedLimit,
      size: body.length,
      total: body.length,
      hasMore: false,
      nextStep: undefined,
    };
  }

  const envelope = (body ?? {}) as ListEnvelope<T>;
  const items = Array.isArray(envelope.results) ? envelope.results : [];
  const hasMore = Boolean(envelope._links?.next);

  return {
    items,
    step: requestedStep,
    limit: envelope.limit ?? requestedLimit,
    size: envelope.size ?? items.length,
    total: envelope.total ?? items.length,
    hasMore,
    nextStep: hasMore ? requestedStep + 1 : undefined,
  };
}
