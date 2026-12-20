export interface CrewhuConfig {
  /** API token for Crewhu API authentication */
  apiToken: string;
  /** Base URL for the Crewhu API */
  baseUrl?: string;
  /** Request timeout in milliseconds */
  timeout?: number;
  /** Maximum number of retries for failed requests */
  maxRetries?: number;
  /** Rate limiter: requests per second */
  rateLimit?: number;
}

export const DEFAULT_CONFIG: Partial<CrewhuConfig> = {
  baseUrl: 'https://api.crewhu.com/api/v1',
  timeout: 30000,
  maxRetries: 3,
  rateLimit: 10, // 10 requests per second - conservative approach since rate limits undocumented
} as const;