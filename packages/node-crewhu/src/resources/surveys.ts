import type { HttpClient } from '../http.js';
import type { Survey, SurveyListParams } from '../types/index.js';
import {
  buildPaginationParams,
  buildQueryParam,
  parseListResponse,
  DEFAULT_LIMIT,
  type PaginatedResponse,
} from '../pagination.js';

export class SurveysResource {
  constructor(private readonly httpClient: HttpClient) {}

  /**
   * List surveys with optional filtering and pagination
   */
  async list(params?: SurveyListParams): Promise<PaginatedResponse<Survey>> {
    const step = params?.step ?? 1;
    const limit = params?.limit ?? DEFAULT_LIMIT;

    const response = await this.httpClient.request<unknown>('/survey', {
      params: {
        ...buildPaginationParams({ step, limit }),
        ...buildQueryParam({
          _updated_at: params?._updated_at,
          inactive: params?.inactive,
          rating: params?.rating,
          reviewed: params?.reviewed,
          ticket_num: params?.ticket_num,
          ...params?.extraQuery,
        }),
      },
    });

    return parseListResponse<Survey>(response, step, limit);
  }

  /**
   * Get a specific survey by its _id (via a query filter — the API has no
   * single-item endpoint)
   */
  async get(id: string): Promise<Survey> {
    const response = await this.httpClient.request<unknown>('/survey', {
      params: { ...buildQueryParam({ _id: id }), limit: '1' },
    });

    const page = parseListResponse<Survey>(response);
    const survey = page.items.find(s => s._id === id) ?? page.items[0];
    if (!survey) {
      throw new Error(`Survey with ID ${id} not found`);
    }
    return survey;
  }

  /**
   * Search surveys by text in comment, summary, customer name, or ticket
   * number. The API has no text-search endpoint, so this fetches a page and
   * filters client-side.
   */
  async search(
    query: string,
    params?: SurveyListParams
  ): Promise<PaginatedResponse<Survey>> {
    const page = await this.list({ limit: 100, ...params });
    const needle = query.toLowerCase();

    const matches = page.items.filter(survey => {
      const haystack = [
        survey.comment,
        survey.summary,
        survey.ticket_num,
        survey.customer_data?.name,
        survey.customer_data?.contact_name,
        survey.rating_label,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });

    return { ...page, items: matches, size: matches.length };
  }
}
