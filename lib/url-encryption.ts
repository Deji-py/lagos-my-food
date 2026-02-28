import { encryptId, decryptId } from "./encryption";

/**
 * Build a URL with encrypted ID parameter
 * Example: buildSecureUrl('/orders', '123') -> '/orders?id=encrypted_string'
 */
export function buildSecureUrl(
  pathname: string,
  id: string | number,
  paramName: string = "id",
): string {
  const encryptedId = encryptId(id);
  return `${pathname}?${paramName}=${encryptedId}`;
}

/**
 * Extract and decrypt ID from URL search parameters
 * Example: extractSecureId(searchParams, 'id') -> '123'
 */
export function extractSecureId(
  searchParams: Record<string, string | string[]> | URLSearchParams,
  paramName: string = "id",
): string {
  let encryptedId: string | undefined;

  // Handle both Record and URLSearchParams
  if (searchParams instanceof URLSearchParams) {
    encryptedId = searchParams.get(paramName) ?? undefined;
  } else {
    const value = searchParams[paramName];
    encryptedId = Array.isArray(value) ? value[0] : value;
  }

  if (!encryptedId) {
    throw new Error(`Missing parameter: ${paramName}`);
  }

  return decryptId(encryptedId);
}

/**
 * Navigate to a secure URL with encrypted ID
 * Usage in client components: secureNavigate('/orders/[id]', id)
 */
export function getSecureUrl(
  baseUrl: string,
  id: string | number,
  paramName: string = "id",
): string {
  return buildSecureUrl(baseUrl, id, paramName);
}

/**
 * Build query string with encrypted ID
 * Example: buildSecureQuery({id: 123, type: 'order'}) -> 'id=encrypted&type=order'
 */
export function buildSecureQuery(
  params: Record<string, any>,
  encryptKeys: string[] = ["id"],
): string {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    if (encryptKeys.includes(key)) {
      queryParams.set(key, encryptId(value));
    } else {
      queryParams.set(key, String(value));
    }
  });

  return queryParams.toString();
}
