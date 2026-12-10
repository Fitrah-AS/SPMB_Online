import crypto from 'node:crypto';

let cachedKey: Buffer | null = null;

function getVaultKey(): Buffer {
  if (cachedKey) return cachedKey;
  const envSecret = process.env.PASSWORD_VAULT_SECRET?.trim();
  if (envSecret) {
    cachedKey = crypto.scryptSync(envSecret, 'spmb-password-vault-v1', 32);
  } else {
    cachedKey = crypto.randomBytes(32);
  }
  return cachedKey;
}

export function encryptAccountPassword(plainPassword: string): string {
  const key = getVaultKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainPassword, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptAccountPassword(payload?: string | null): string | null {
  if (!payload || typeof payload !== 'string') return null;
  const parts = payload.split(':');
  if (parts.length !== 3) return null;

  try {
    const key = getVaultKey();
    const iv = Buffer.from(parts[0], 'base64');
    const authTag = Buffer.from(parts[1], 'base64');
    const encrypted = Buffer.from(parts[2], 'base64');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}
