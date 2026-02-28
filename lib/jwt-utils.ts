/**
 * Decode JWT token without verification (client-side only)
 * Returns the payload or null if invalid
 */
export function decodeJWT(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    // Decode the payload (second part)
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch (error) {
    console.error("Failed to decode JWT:", error);
    return null;
  }
}

/**
 * Get token expiration time in milliseconds
 * Returns null if token is invalid or has no expiration
 */
export function getTokenExpiration(token: string): number | null {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) {
    return null;
  }

  // exp is in seconds, convert to milliseconds
  return decoded.exp * 1000;
}

/**
 * Check if token is expired or will expire within the given buffer time
 * @param token JWT token
 * @param bufferMinutes Minutes before expiration to consider token as "expired" (default: 5)
 */
export function isTokenExpiringSoon(
  token: string,
  bufferMinutes: number = 5,
): boolean {
  const expirationTime = getTokenExpiration(token);
  if (!expirationTime) {
    return true; // Consider invalid tokens as expired
  }

  const now = Date.now();
  const bufferMs = bufferMinutes * 60 * 1000;

  // Token is expiring soon if current time + buffer >= expiration time
  return now + bufferMs >= expirationTime;
}

/**
 * Get time in milliseconds until token should be refreshed
 * Returns null if token is already expired or invalid
 * @param token JWT token
 * @param bufferMinutes Minutes before expiration to refresh (default: 5)
 */
export function getTimeUntilRefresh(
  token: string,
  bufferMinutes: number = 5,
): number | null {
  const expirationTime = getTokenExpiration(token);
  if (!expirationTime) {
    return null;
  }

  const now = Date.now();
  const bufferMs = bufferMinutes * 60 * 1000;
  const refreshTime = expirationTime - bufferMs;

  // If refresh time has passed, return 0 to refresh immediately
  if (now >= refreshTime) {
    return 0;
  }

  return refreshTime - now;
}
