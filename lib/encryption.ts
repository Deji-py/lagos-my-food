import crypto from "crypto";

// Use an environment variable for encryption key, or a sensible default
const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || "lagos-my-food-secret-key-2024";
const ALGORITHM = "aes-256-cbc";

// Ensure key is exactly 32 bytes for aes-256
const KEY = crypto.createHash("sha256").update(String(ENCRYPTION_KEY)).digest();

/**
 * Encrypt a string using AES-256-CBC
 * @param text - The text to encrypt
 * @returns Encrypted string in hex format (safe for URLs)
 */
export function encrypt(text: string): string {
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);

    let encrypted = cipher.update(text, "utf-8", "hex");
    encrypted += cipher.final("hex");

    // Combine IV and encrypted data, separated by a colon for easy parsing
    return `${iv.toString("hex")}:${encrypted}`;
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt data");
  }
}

/**
 * Decrypt a string encrypted with encrypt()
 * @param encryptedText - The encrypted string in format "iv:encrypted"
 * @returns Decrypted string
 */
export function decrypt(encryptedText: string): string {
  try {
    const [ivHex, encrypted] = encryptedText.split(":");

    if (!ivHex || !encrypted) {
      throw new Error("Invalid encrypted format");
    }

    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);

    let decrypted = decipher.update(encrypted, "hex", "utf-8");
    decrypted += decipher.final("utf-8");

    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Failed to decrypt data");
  }
}

/**
 * Encrypt a number (like database ID) to a URL-safe string
 * @param id - The ID to encrypt
 * @returns URL-safe encrypted string
 */
export function encryptId(id: string | number): string {
  const encrypted = encrypt(String(id));
  // URL encode the encrypted string to make it safe for URLs
  return encodeURIComponent(encrypted);
}

/**
 * Decrypt an encrypted ID from URL
 * @param encryptedId - The encrypted ID from URL
 * @returns Original ID as string
 */
export function decryptId(encryptedId: string): string {
  try {
    const decoded = decodeURIComponent(encryptedId);
    return decrypt(decoded);
  } catch (error) {
    console.error("Failed to decrypt ID:", error);
    throw new Error("Invalid or corrupted ID");
  }
}
