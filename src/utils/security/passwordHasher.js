/**
 * GraceOS - Native Web Cryptography Password Hasher
 * Uses PBKDF2 with SHA-256 and cryptographic salts.
 * Zero external dependencies.
 */

/**
 * Hash a password with an optional salt using PBKDF2 (100,000 iterations).
 * @param {string} password 
 * @param {string} [existingSaltHex] 
 * @returns {Promise<{ hash: string, salt: string }>}
 */
export async function hashPassword(password, existingSaltHex = null) {
  const enc = new TextEncoder();
  const cryptoObj = typeof window !== 'undefined' ? window.crypto : globalThis.crypto;
  
  let salt;
  if (existingSaltHex) {
    const matches = existingSaltHex.match(/.{1,2}/g) || [];
    salt = new Uint8Array(matches.map(byte => parseInt(byte, 16)));
  } else {
    salt = cryptoObj.getRandomValues(new Uint8Array(16));
  }

  const keyMaterial = await cryptoObj.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await cryptoObj.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );

  const hashArray = Array.from(new Uint8Array(derivedBits));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');

  return { hash: hashHex, salt: saltHex };
}

/**
 * Verify a plain text password against a stored PBKDF2 hash and salt.
 * Also supports backward compatibility if old record had an unhashed password.
 * @param {string} plainPassword 
 * @param {string} storedHash 
 * @param {string} [saltHex] 
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(plainPassword, storedHash, saltHex = null) {
  if (!plainPassword || !storedHash) return false;

  // If salt is present, run PBKDF2 verification
  if (saltHex) {
    try {
      const { hash } = await hashPassword(plainPassword, saltHex);
      return hash === storedHash;
    } catch {
      return false;
    }
  }

  // Fallback: If storedHash is already a 64-char hex (SHA-256 without salt)
  if (storedHash.length === 64 && /^[0-9a-fA-F]+$/.test(storedHash)) {
    try {
      const enc = new TextEncoder();
      const cryptoObj = typeof window !== 'undefined' ? window.crypto : globalThis.crypto;
      const digest = await cryptoObj.subtle.digest('SHA-256', enc.encode(plainPassword));
      const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
      return hex === storedHash.toLowerCase();
    } catch {
      return false;
    }
  }

  // Legacy plaintext match
  return plainPassword === storedHash;
}
