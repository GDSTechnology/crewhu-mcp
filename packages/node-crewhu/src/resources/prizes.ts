import type { HttpClient } from '../http.js';
import type { Prize, PrizeListParams } from '../types/index.js';
import {
  buildPaginationParams,
  buildQueryParam,
  parseListResponse,
  DEFAULT_LIMIT,
  type PaginatedResponse,
} from '../pagination.js';

export class PrizesResource {
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * List prizes with optional filtering and pagination
   */
  async list(params?: PrizeListParams): Promise<PaginatedResponse<Prize>> {
    const step = params?.step ?? 1;
    const limit = params?.limit ?? DEFAULT_LIMIT;

    const response = await this.httpClient.request<unknown>('/prize', {
      params: {
        ...buildPaginationParams({ step, limit }),
        ...buildQueryParam({
          _updated_at: params?._updated_at,
          inactive: params?.inactive,
          ...params?.extraQuery,
        }),
      },
    });

    return parseListResponse<Prize>(response, step, limit);
  }

  /**
   * Get a specific prize by _id (via a query filter — the API has no
   * single-item endpoint)
   */
  async get(id: string): Promise<Prize> {
    const response = await this.httpClient.request<unknown>('/prize', {
      params: { ...buildQueryParam({ _id: id }), limit: '1' },
    });

    const page = parseListResponse<Prize>(response);
    const prize = page.items.find(p => p._id === id) ?? page.items[0];
    if (!prize) {
      throw new Error(`Prize with ID ${id} not found`);
    }
    return prize;
  }

  /**
   * List active (non-inactive) prizes
   */
  async getAvailable(params?: PrizeListParams): Promise<PaginatedResponse<Prize>> {
    return this.list({ ...params, inactive: false });
  }
}
