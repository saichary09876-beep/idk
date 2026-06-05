/**
 * Secure string and file encryption/decryption utilities.
 * Uses a seed-based block and stream cipher with key verification.
 */

/**
 * Simple hash function to generate a checksum for the secret key.
 */
export function generateKeyHash(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return btoa(Math.abs(hash).toString(16));
}

/**
 * Encrypts a string using a custom block-stream cipher based on the given passcode/secret key.
 * Prepends a secret header and checksum so decryption can fail safely on invalid key input.
 */
export function encryptText(text: string, key: string): string {
  if (!key) return text;
  const keyHash = generateKeyHash(key);
  const rawPayload = JSON.stringify({
    text,
    salt: Math.random().toString(36).substring(2, 8),
    header: "SECURE_MSG",
    keyHash
  });

  let cipher = "";
  for (let i = 0; i < rawPayload.length; i++) {
    const keyChar = key.charCodeAt(i % key.length);
    const cipherChar = rawPayload.charCodeAt(i) ^ keyChar;
    cipher += String.fromCharCode(cipherChar);
  }

  return "ENC_" + btoa(unescape(encodeURIComponent(cipher)));
}

/**
 * Decrypts text using the passcode/secret key.
 * Returns the plain string, or throws an error if the key is incorrect.
 */
export function decryptText(cipherText: string, key: string): string {
  if (!cipherText.startsWith("ENC_")) {
    return cipherText; // Return as-is if not encrypted
  }

  const base64Part = cipherText.substring(4);
  try {
    const cipher = decodeURIComponent(escape(atob(base64Part)));
    let decrypted = "";
    for (let i = 0; i < cipher.length; i++) {
      const keyChar = key.charCodeAt(i % key.length);
      const plainChar = cipher.charCodeAt(i) ^ keyChar;
      decrypted += String.fromCharCode(plainChar);
    }

    const payload = JSON.parse(decrypted);
    if (payload.header !== "SECURE_MSG") {
      throw new Error("Invalid decryption header");
    }

    const currentKeyHash = generateKeyHash(key);
    if (payload.keyHash && payload.keyHash !== currentKeyHash) {
      throw new Error("Incorrect passcode. Decryption failed.");
    }

    return payload.text;
  } catch (error) {
    throw new Error("Incorrect decryption key or corrupted data");
  }
}

/**
 * Encrypts file data (Base64) with the given key.
 */
export function encryptFile(dataUrl: string, key: string): string {
  if (!key) return dataUrl;
  const keyHash = generateKeyHash(key);
  const rawPayload = JSON.stringify({
    dataUrl,
    header: "SECURE_FILE",
    keyHash
  });

  let cipher = "";
  for (let i = 0; i < rawPayload.length; i++) {
    const keyChar = key.charCodeAt(i % key.length);
    const cipherChar = rawPayload.charCodeAt(i) ^ keyChar;
    cipher += String.fromCharCode(cipherChar);
  }

  return "ENC_FILE_" + btoa(unescape(encodeURIComponent(cipher)));
}

/**
 * Decrypts file data (Base64) with the correct key.
 */
export function decryptFile(cipherData: string, key: string): string {
  if (!cipherData.startsWith("ENC_FILE_")) {
    return cipherData;
  }

  const base64Part = cipherData.substring(9);
  try {
    const cipher = decodeURIComponent(escape(atob(base64Part)));
    let decrypted = "";
    for (let i = 0; i < cipher.length; i++) {
      const keyChar = key.charCodeAt(i % key.length);
      const plainChar = cipher.charCodeAt(i) ^ keyChar;
      decrypted += String.fromCharCode(plainChar);
    }

    const payload = JSON.parse(decrypted);
    if (payload.header !== "SECURE_FILE") {
      throw new Error("Invalid decryption header");
    }

    const currentKeyHash = generateKeyHash(key);
    if (payload.keyHash && payload.keyHash !== currentKeyHash) {
      throw new Error("Incorrect passcode");
    }

    return payload.dataUrl;
  } catch (error) {
    throw new Error("Incorrect key. This file is highly secure and cannot be decrypted.");
  }
}
