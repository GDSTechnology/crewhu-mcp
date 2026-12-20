import type { HttpClient } from '../http.js';
import type { User, UserListParams } from '../types/index.js';
import {
  buildPaginationParams,
  buildQueryParam,
  parseListResponse,
  DEFAULT_LIMIT,
  type PaginatedResponse,
} from '../pagination.js';

export class UsersResource {
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * List users with optional filtering and pagination
   */
  async list(params?: UserListParams): Promise<PaginatedResponse<User>> {
    const step = params?.step ?? 1;
    const limit = params?.limit ?? DEFAULT_LIMIT;

    const response = await this.httpClient.request<unknown>('/user', {
      params: {
        ...buildPaginationParams({ step, limit }),
        ...buildQueryParam({
          _updated_at: params?._updated_at,
          inactive: params?.inactive,
          ...params?.extraQuery,
        }),
      },
    });

    return parseListResponse<User>(response, step, limit);
  }

  /**
   * Get a specific user by _id (via a query filter — the API has no
   * single-item endpoint)
   */
  async get(id: string): Promise<User> {
    const response = await this.httpClient.request<unknown>('/user', {
      params: { ...buildQueryParam({ _id: id }), limit: '1' },
    });

    const page = parseListResponse<User>(response);
    const user = page.items.find(u => u._id === id) ?? page.items[0];
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }
    return user;
  }

  /**
   * Search users by name, employee ID, department, or position. The API has
   * no text-search endpoint, so this fetches a page and filters client-side.
   */
  async search(
    query: string,
    params?: UserListParams
  ): Promise<PaginatedResponse<User>> {
    const page = await this.list({ limit: 100, ...params });
    const needle = query.toLowerCase();

    const matches = page.items.filter(user => {
      const haystack = [
        user.firstname,
        user.lastname,
        user.employee_id,
        user.department,
        user.position,
        user.location,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });

    return { ...page, items: matches, size: matches.length };
  }
}
