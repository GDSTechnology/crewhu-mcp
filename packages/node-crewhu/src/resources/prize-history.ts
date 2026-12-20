import type { HttpClient } from '../http.js';
import type { PrizeHistory, PrizeHistoryListParams } from '../types/index.js';
import {
  buildPaginationParams,
  buildQueryParam,
  parseListResponse,
  DEFAULT_LIMIT,
  type PaginatedResponse,
} from '../pagination.js';

export class PrizeHistoryResource {
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * List prize history (redemption ledger) with optional filtering and pagination
   */
  async list(params?: PrizeHistoryListParams): Promise<PaginatedResponse<PrizeHistory>> {
    const step = params?.step ?? 1;
    const limit = params?.limit ?? DEFAULT_LIMIT;

    const response = await this.httpClient.request<unknown>('/prizehistory', {
      params: {
        ...buildPaginationParams({ step, limit }),
        ...buildQueryParam({
          _updated_at: params?._updated_at,
          user: params?.user,
          prize: params?.prize,
          status: params?.status,
          ...params?.extraQuery,
        }),
      },
    });

    return parseListResponse<PrizeHistory>(response, step, limit);
  }

  /**
   * List redemptions for a specific user
   */
  async getByUser(
    userId: string,
    params?: PrizeHistoryListParams
  ): Promise<PaginatedResponse<PrizeHistory>> {
    return this.list({ ...params, user: userId });
  }

  /**
   * List redemptions that look pending. Status values are undocumented, so
   * this fetches a page and filters client-side for statuses containing
   * "pend" (case-insensitive), excluding cancelled entries.
   */
  async getPending(params?: PrizeHistoryListParams): Promise<PaginatedResponse<PrizeHistory>> {
    const page = await this.list({ limit: 100, ...params });
    const pending = page.items.filter(
      entry => entry.status && /pend/i.test(entry.status) && !entry.date_cancel
    );
    return { ...page, items: pending, size: pending.length };
  }
}
