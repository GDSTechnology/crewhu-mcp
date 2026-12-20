/**
 * Token bucket rate limiter implementation
 * Allows burst requests up to bucket capacity while maintaining steady rate
 */
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private readonly rate: number, // tokens per second
    private readonly capacity: number = rate * 2 // burst capacity
  ) {
    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  /**
   * Check if a request is allowed and consume a token if so
   * @returns Promise that resolves when the request can proceed
   */
  async checkLimit(): Promise<void> {
    this.refillTokens();

    if (this.tokens >= 1) {
      this.tokens -= 1;
      return;
    }

    // Wait until we can get a token
    const waitTime = (1 - this.tokens) / this.rate * 1000;
    await new Promise(resolve => setTimeout(resolve, waitTime));
    this.tokens = 0;
  }

  private refillTokens(): void {
    const now = Date.now();
    const timePassed = (now - this.lastRefill) / 1000;
    const tokensToAdd = timePassed * this.rate;

    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }
}