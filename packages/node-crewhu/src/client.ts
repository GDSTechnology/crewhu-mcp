import { HttpClient } from './http.js';
import { RateLimiter } from './rate-limiter.js';
import type { CrewhuConfig } from './config.js';
import { DEFAULT_CONFIG } from './config.js';

// Resource imports
import { SurveysResource } from './resources/surveys.js';
import { UsersResource } from './resources/users.js';
import { BadgesResource } from './resources/badges.js';
import { BadgeHistoryResource } from './resources/badge-history.js';
import { PrizesResource } from './resources/prizes.js';
import { PrizeHistoryResource } from './resources/prize-history.js';

export class CrewhuClient {
  private readonly httpClient: HttpClient;

  // Resource instances
  public readonly surveys: SurveysResource;
  public readonly users: UsersResource;
  public readonly badges: BadgesResource;
  public readonly badgeHistory: BadgeHistoryResource;
  public readonly prizes: PrizesResource;
  public readonly prizeHistory: PrizeHistoryResource;

  constructor(config: CrewhuConfig) {
    // Validate required configuration
    if (!config.apiToken) {
      throw new Error('API token is required');
    }

    // Merge with defaults
    const fullConfig = { ...DEFAULT_CONFIG, ...config };

    // Create rate limiter
    const rateLimiter = new RateLimiter(fullConfig.rateLimit!);

    // Create HTTP client
    this.httpClient = new HttpClient({
      baseUrl: fullConfig.baseUrl!,
      apiToken: config.apiToken,
      timeout: fullConfig.timeout!,
      maxRetries: fullConfig.maxRetries!,
      rateLimiter,
    });

    // Initialize resource classes
    this.surveys = new SurveysResource(this.httpClient);
    this.users = new UsersResource(this.httpClient);
    this.badges = new BadgesResource(this.httpClient);
    this.badgeHistory = new BadgeHistoryResource(this.httpClient);
    this.prizes = new PrizesResource(this.httpClient);
    this.prizeHistory = new PrizeHistoryResource(this.httpClient);
  }

  /**
   * Test the connection to Crewhu API
   * This attempts to fetch a small amount of data to verify credentials
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      // Try to fetch a small set of surveys to test the connection
      await this.surveys.list({ limit: 1 });
      return { success: true, message: 'Connection successful' };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }
}