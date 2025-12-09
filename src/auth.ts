/**
 * Aikido OAuth 2.0 authentication module
 * Implements client credentials flow with token caching and auto-refresh
 */

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface AikidoAuthConfig {
  clientId: string;
  clientSecret: string;
  baseUrl?: string;
}

export class AikidoAuth {
  private clientId: string;
  private clientSecret: string;
  private baseUrl: string;
  private token: string | null = null;
  private expiresAt: Date | null = null;

  constructor(config: AikidoAuthConfig) {
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.baseUrl = config.baseUrl ?? 'https://app.aikido.dev/api';
  }

  /**
   * Create from environment variables
   */
  static fromEnv(): AikidoAuth {
    const clientId = process.env.AIKIDO_CLIENT_ID;
    const clientSecret = process.env.AIKIDO_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error(
        'Missing required environment variables: AIKIDO_CLIENT_ID and AIKIDO_CLIENT_SECRET'
      );
    }

    return new AikidoAuth({
      clientId,
      clientSecret,
      baseUrl: process.env.AIKIDO_API_URL,
    });
  }

  /**
   * Get Basic Auth header value
   */
  private getBasicAuth(): string {
    const credentials = `${this.clientId}:${this.clientSecret}`;
    const encoded = Buffer.from(credentials).toString('base64');
    return `Basic ${encoded}`;
  }

  /**
   * Check if current token is valid
   */
  private isTokenValid(): boolean {
    if (!this.token || !this.expiresAt) {
      return false;
    }
    // Add 60 second buffer before expiry
    const bufferMs = 60 * 1000;
    return new Date().getTime() < this.expiresAt.getTime() - bufferMs;
  }

  /**
   * Fetch a new access token from Aikido
   */
  private async fetchToken(): Promise<string> {
    const response = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Authorization': this.getBasicAuth(),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to get access token: ${response.status} ${text}`);
    }

    const data = (await response.json()) as TokenResponse;
    this.token = data.access_token;
    this.expiresAt = new Date(Date.now() + data.expires_in * 1000);

    return this.token;
  }

  /**
   * Get a valid access token, fetching a new one if needed
   */
  async getToken(): Promise<string> {
    if (this.isTokenValid()) {
      return this.token!;
    }
    return this.fetchToken();
  }

  /**
   * Force refresh the token (e.g., on 401 response)
   */
  async refreshToken(): Promise<string> {
    this.token = null;
    this.expiresAt = null;
    return this.fetchToken();
  }

  /**
   * Clear cached token
   */
  clearToken(): void {
    this.token = null;
    this.expiresAt = null;
  }
}
