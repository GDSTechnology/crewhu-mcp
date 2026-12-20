import type { HttpClient } from '../http.js';
import type { BadgeHistory, BadgeHistoryListParams } from '../types/index.js';
import {
  buildPaginationParams,
  buildQueryParam,
  parseListResponse,
  DEFAULT_LIMIT,
  type PaginatedResponse,
} from '../pagination.js';

export class BadgeHistoryResource {
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * List badge history (peer recognition feed) with optional filtering and pagination
   */
  async list(params?: BadgeHistoryListParams): Promise<PaginatedResponse<BadgeHistory>> {
    const step = params?.step ?? 1;
    const limit = params?.limit ?? DEFAULT_LIMIT;

    const response = await this.httpClient.request<unknown>('/badgehistory', {
      params: {
        ...buildPaginationParams({ step, limit }),
        ...buildQueryParam({
          _updated_at: params?._updated_at,
          toUsers: params?.toUser,
          badge: params?.badge,
          ...params?.extraQuery,
        }),
      },
    });

    return parseListResponse<BadgeHistory>(response, step, limit);
  }

  /**
   * List badges given to a specific user
   */
  async getByUser(
    userId: string,
    params?: BadgeHistoryListParams
  ): Promise<PaginatedResponse<BadgeHistory>> {
    return this.list({ ...params, toUser: userId });
  }
}
