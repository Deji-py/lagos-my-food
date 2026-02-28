# URL Security & Encryption Guide

This guide explains how to use the URL encryption system to protect database IDs from being exposed in client-side URLs.

## Setup

### Environment Variables

Add your encryption key to `.env.local`:

```bash
ENCRYPTION_KEY=your-secret-key-here
```

If not provided, a default key will be used (for development only).

## Usage Examples

### 1. Encrypting IDs in Server Components

When generating links in server components or API routes, encrypt the IDs:

```typescript
import { buildSecureUrl } from "@/lib/url-encryption";

// Generate a secure URL with encrypted ID
const orderUrl = buildSecureUrl('/order-details', order.id);
// Result: /order-details?id=iv:encryptedstring

// Use in href
<Link href={orderUrl}>View Order</Link>
```

### 2. Decrypting IDs in Server Components

When receiving encrypted IDs from URL parameters in server components:

```typescript
// In a Server Component
import { extractSecureId } from "@/lib/url-encryption";

interface PageProps {
  searchParams: { id?: string };
}

export default async function OrderPage({ searchParams }: PageProps) {
  try {
    const orderId = extractSecureId(searchParams, 'id');
    // Use orderId to fetch from database
    const order = await getOrder(orderId);
  } catch (error) {
    // Handle invalid/missing ID
    return <div>Invalid order</div>;
  }
}
```

### 3. Decrypting IDs in Client Components

For client-side components using `useSearchParams`:

```typescript
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { extractSecureId } from "@/lib/url-encryption";

export function OrderDetails() {
  const searchParams = useSearchParams();
  const router = useRouter();

  try {
    const orderId = extractSecureId(
      Object.fromEntries(searchParams.entries()),
      "id",
    );
    // Use orderId to fetch data
  } catch (error) {
    router.push("/404");
  }
}
```

### 4. Building Secure Queries

For more complex URL parameters:

```typescript
import { buildSecureQuery } from "@/lib/url-encryption";

// Encrypt specific parameters
const query = buildSecureQuery(
  {
    id: 123,
    type: "order",
    status: "pending",
  },
  ["id"], // Only encrypt 'id' parameter
);

// Result: id=encrypted&type=order&status=pending
const url = `/admin/orders?${query}`;
```

### 5. Direct Encryption/Decryption

For custom use cases:

```typescript
import { encryptId, decryptId } from "@/lib/encryption";

// Encrypt
const encrypted = encryptId(123); // "iv:encryptedstring"

// Decrypt
const decrypted = decryptId(encrypted); // "123"
```

## Real-World Example: Order Page

### Server: Generate Encrypted Link

```typescript
// In order list page
import { buildSecureUrl } from "@/lib/url-encryption";

export async function OrdersList() {
  const orders = await getOrders();

  return (
    <div>
      {orders.map((order) => (
        <Link key={order.id} href={buildSecureUrl('/orders', order.id)}>
          Order {order.id}
        </Link>
      ))}
    </div>
  );
}
```

### Server: Decrypt and Use

```typescript
// In order detail page
import { extractSecureId } from "@/lib/url-encryption";

interface OrderPageProps {
  searchParams: { id?: string };
}

export default async function OrderPage({ searchParams }: OrderPageProps) {
  const orderId = extractSecureId(searchParams, 'id');
  const order = await db.orders.findById(orderId);

  return <div>{order.number}</div>;
}
```

## Security Notes

1. **Environment Variables**: Always set `ENCRYPTION_KEY` in production
2. **HTTPS Only**: Use HTTPS in production to prevent man-in-the-middle attacks
3. **Key Rotation**: If you change the encryption key, old URLs will become invalid
4. **Error Handling**: Always wrap decryption in try-catch blocks
5. **Type Safety**: The encrypted strings are URL-safe and can be used directly in href attributes

## Migration Guide

### Before (Exposed IDs)

```typescript
// ❌ Bad: Database ID visible in URL
const url = `/orders?id=${order.id}`;
// URL: /orders?id=12345
```

### After (Encrypted IDs)

```typescript
// ✅ Good: Database ID encrypted
import { buildSecureUrl } from "@/lib/url-encryption";
const url = buildSecureUrl("/orders", order.id);
// URL: /orders?id=a1b2c3d4e5f6...
```

## Troubleshooting

### "Invalid encrypted format"

This usually means:

- The encrypted string was modified
- Different encryption key was used
- URL encoding/decoding issue

### "Failed to decrypt data"

- Check that `ENCRYPTION_KEY` is consistent
- Verify the encrypted ID hasn't been corrupted in transit
- Ensure you're using the same decryption function

## Performance Considerations

- Encryption/decryption is fast for short strings (IDs)
- Each encryption uses a random IV (salt), so same ID encrypts to different strings
- No caching needed - decrypt on each request for security
