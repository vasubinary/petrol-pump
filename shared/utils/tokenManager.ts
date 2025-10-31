// Client-side token manager for Next.js applications
// Handles JWT token storage and retrieval with expiration

export interface TokenData {
  token: string;
  user?: any;
  expiresAt?: number;
}

const TOKEN_KEY = 'authToken';
const TOKEN_DATA_KEY = 'authTokenData';

export class TokenManager {
  /**
   * Gets the current authentication token
   */
  static getToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      // First, try to get token from the data object (for expiration check)
      const tokenData = this.getTokenData();
      if (tokenData) {
        // Check if token is expired
        if (tokenData.expiresAt && tokenData.expiresAt < Date.now()) {
          this.clearToken();
          return null;
        }
        return tokenData.token;
      }

      // Fallback to direct token storage (for backwards compatibility)
      return localStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  /**
   * Sets the authentication token with optional user data and expiration
   */
  static setToken(data: TokenData): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      // Store token directly (for backwards compatibility)
      localStorage.setItem(TOKEN_KEY, data.token);

      // Store full token data with expiration
      localStorage.setItem(TOKEN_DATA_KEY, JSON.stringify({
        token: data.token,
        user: data.user,
        expiresAt: data.expiresAt,
      }));
    } catch (error) {
      console.error('Error setting token:', error);
    }
  }

  /**
   * Gets the full token data including user info and expiration
   */
  static getTokenData(): TokenData | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const tokenDataStr = localStorage.getItem(TOKEN_DATA_KEY);
      if (!tokenDataStr) {
        // Fallback: try to construct from individual token
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
          return { token };
        }
        return null;
      }

      const tokenData: TokenData = JSON.parse(tokenDataStr);

      // Check if token is expired
      if (tokenData.expiresAt && tokenData.expiresAt < Date.now()) {
        this.clearToken();
        return null;
      }

      return tokenData;
    } catch (error) {
      console.error('Error getting token data:', error);
      return null;
    }
  }

  /**
   * Gets the user data from stored token
   */
  static getUser(): any | null {
    const tokenData = this.getTokenData();
    return tokenData?.user || null;
  }

  /**
   * Checks if the token is valid (exists and not expired)
   */
  static isValid(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    const tokenData = this.getTokenData();
    if (!tokenData) {
      return true; // If no expiration set, assume valid
    }

    if (tokenData.expiresAt && tokenData.expiresAt < Date.now()) {
      return false;
    }

    return true;
  }

  /**
   * Clears the authentication token and data
   */
  static clearToken(): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_DATA_KEY);
    } catch (error) {
      console.error('Error clearing token:', error);
    }
  }

  /**
   * Checks if token is expired
   */
  static isExpired(): boolean {
    const tokenData = this.getTokenData();
    if (!tokenData || !tokenData.expiresAt) {
      return false; // If no expiration set, assume not expired
    }

    return tokenData.expiresAt < Date.now();
  }

  /**
   * Gets the time remaining until token expiration (in milliseconds)
   * Returns null if no expiration is set
   */
  static getTimeUntilExpiration(): number | null {
    const tokenData = this.getTokenData();
    if (!tokenData || !tokenData.expiresAt) {
      return null;
    }

    const remaining = tokenData.expiresAt - Date.now();
    return remaining > 0 ? remaining : 0;
  }
}

