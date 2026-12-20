import type { HttpClient } from '../http.js';
import type { Badge, BadgeListParams, Contest, ContestUpdateData } from '../types/index.js';
import {
  buildPaginationParams,
  buildQueryParam,
  parseListResponse,
  DEFAULT_LIMIT,
  type PaginatedResponse,
} from '../pagination.js';

export class BadgesResource {
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * List badges with optional filtering and pagination
   */
  async list(params?: BadgeListParams): Promise<PaginatedResponse<Badge>> {
    const step = params?.step ?? 1;
    const limit = params?.limit ?? DEFAULT_LIMIT;

    const response = await this.httpClient.request<unknown>('/badge', {
      params: {
        ...buildPaginationParams({ step, limit }),
        ...buildQueryParam({
          _updated_at: params?._updated_at,
          inactive: params?.inactive,
          ...params?.extraQuery,
        }),
      },
    });

    return parseListResponse<Badge>(response, step, limit);
  }

  /**
   * Get a specific badge by _id (via a query filter — the API has no
   * single-item endpoint)
   */
  async get(id: string): Promise<Badge> {
    const response = await this.httpClient.request<unknown>('/badge', {
      params: { ...buildQueryParam({ _id: id }), limit: '1' },
    });

    const page = parseListResponse<Badge>(response);
    const badge = page.items.find(b => b._id === id) ?? page.items[0];
    if (!badge) {
      throw new Error(`Badge with ID ${id} not found`);
    }
    return badge;
  }

  /**
   * Update contest target (documented write operation)
   */
  async updateContestTarget(data: ContestUpdateData): Promise<Contest> {
    return this.httpClient.request<Contest>('/badge', {
      method: 'POST',
      body: data,
    });
  }
}
