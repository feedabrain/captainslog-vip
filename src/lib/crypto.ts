"use client";

const PBKDF2_ITERATIONS = 600_000;
const KEY_LENGTH = 256;

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buf = new Uint8Array(length);
  crypto.getRandomValues(buf);
  return buf;
}

function base64ToBuffer(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buf = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    buf[i] = binary.charCodeAt(i);
  }
  return buf;
}

function bufferToBase64(buffer: Uint8Array<ArrayBuffer>): string {
  let binary = "";
  for (let i = 0; i < buffer.byteLength; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return btoa(binary);
}

export function generateSalt(): string {
  return bufferToBase64(randomBytes(32));
}

export function generateIV(): string {
  return bufferToBase64(randomBytes(12));
}

export async function deriveKey(
  passphrase: string,
  saltBase64: string
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passphraseBytes: Uint8Array<ArrayBuffer> = new Uint8Array(
    encoder.encode(passphrase).buffer as ArrayBuffer
  );
  const saltBuf = base64ToBuffer(saltBase64);

  const importedKey = await crypto.subtle.importKey(
    "raw",
    passphraseBytes,
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuf,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    importedKey,
    { name: "AES-GCM", length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptText(
  plaintext: string,
  key: CryptoKey,
  ivBase64?: string
): Promise<{ ciphertext: string; iv: string }> {
  const iv: Uint8Array<ArrayBuffer> = ivBase64
    ? base64ToBuffer(ivBase64)
    : randomBytes(12);

  const encoder = new TextEncoder();
  const encoded: Uint8Array<ArrayBuffer> = new Uint8Array(
    encoder.encode(plaintext).buffer as ArrayBuffer
  );

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );

  return {
    ciphertext: bufferToBase64(new Uint8Array(encrypted)),
    iv: bufferToBase64(iv),
  };
}

export async function decryptText(
  ciphertextBase64: string,
  key: CryptoKey,
  ivBase64: string
): Promise<string> {
  const ciphertext = base64ToBuffer(ciphertextBase64);
  const iv = base64ToBuffer(ivBase64);

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );

  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

export async function encryptJson(
  obj: unknown,
  key: CryptoKey,
  ivBase64?: string
): Promise<{ ciphertext: string; iv: string }> {
  return encryptText(JSON.stringify(obj), key, ivBase64);
}

export async function decryptJson<T>(
  ciphertextBase64: string,
  key: CryptoKey,
  ivBase64: string
): Promise<T> {
  const plaintext = await decryptText(ciphertextBase64, key, ivBase64);
  return JSON.parse(plaintext) as T;
}
