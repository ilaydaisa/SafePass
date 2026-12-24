const VAULT_KEY = 'safepass_vault';
const VERIFIER_TEXT = 'safepass-verifier';
const PBKDF2_ITERATIONS = 600000;

// Eski sürüm: sabit salt kullanıyor ve anahtarın kendisini localStorage'a yazıyordu
const LEGACY_HASH_KEY = 'safepass_master_hash';
const LEGACY_SALT = 'safepass-salt-v1';
const LEGACY_ITERATIONS = 100000;

interface VaultMeta {
  salt: string;
  iterations: number;
  verifier: string;
}

export class EncryptionService {
  private static encoder = new TextEncoder();
  private static decoder = new TextDecoder();

  static hasMasterPassword(): boolean {
    return localStorage.getItem(VAULT_KEY) !== null || this.hasLegacyVault();
  }

  static hasLegacyVault(): boolean {
    return localStorage.getItem(LEGACY_HASH_KEY) !== null;
  }

  static clearLegacyVault(): void {
    localStorage.removeItem(LEGACY_HASH_KEY);
  }

  // Rastgele salt ile yeni kasa oluşturur. Şifre veya anahtar saklanmaz,
  // yalnızca salt ve anahtarla şifrelenmiş sabit bir metin saklanır.
  static async createVault(masterPassword: string): Promise<CryptoKey> {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await this.deriveKey(masterPassword, salt, PBKDF2_ITERATIONS);
    const meta: VaultMeta = {
      salt: btoa(String.fromCharCode(...salt)),
      iterations: PBKDF2_ITERATIONS,
      verifier: await this.encrypt(VERIFIER_TEXT, key),
    };
    localStorage.setItem(VAULT_KEY, JSON.stringify(meta));
    return key;
  }

  // Şifre doğruysa kasa anahtarını, yanlışsa veya kasa yoksa null döndürür
  static async openVault(masterPassword: string): Promise<CryptoKey | null> {
    const stored = localStorage.getItem(VAULT_KEY);
    if (!stored) return null;

    const meta: VaultMeta = JSON.parse(stored);
    const salt = Uint8Array.from(atob(meta.salt), c => c.charCodeAt(0));
    const key = await this.deriveKey(masterPassword, salt, meta.iterations);
    try {
      return (await this.decrypt(meta.verifier, key)) === VERIFIER_TEXT ? key : null;
    } catch {
      return null;
    }
  }

  static async openLegacyVault(masterPassword: string): Promise<CryptoKey | null> {
    const key = await this.deriveKey(
      masterPassword,
      this.encoder.encode(LEGACY_SALT),
      LEGACY_ITERATIONS,
      true
    );
    const exported = await crypto.subtle.exportKey('raw', key);
    const hash = btoa(String.fromCharCode(...new Uint8Array(exported)));
    return hash === localStorage.getItem(LEGACY_HASH_KEY) ? key : null;
  }

  private static async deriveKey(
    masterPassword: string,
    salt: BufferSource,
    iterations: number,
    extractable = false
  ): Promise<CryptoKey> {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      this.encoder.encode(masterPassword),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      extractable,
      ['encrypt', 'decrypt']
    );
  }

  static async encrypt(plaintext: string, key: CryptoKey): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = this.encoder.encode(plaintext);

    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );

    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(ciphertext), iv.length);

    return btoa(String.fromCharCode(...combined));
  }

  static async decrypt(encrypted: string, key: CryptoKey): Promise<string> {
    try {
      const combined = Uint8Array.from(atob(encrypted), c => c.charCodeAt(0));
      const iv = combined.slice(0, 12);
      const ciphertext = combined.slice(12);

      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        ciphertext
      );

      return this.decoder.decode(decrypted);
    } catch (error) {
      throw new Error('Decryption failed. Wrong password or corrupted data.');
    }
  }

  static calculatePasswordStrength(password: string): number {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return Math.min(strength, 4);
  }

  static getStrengthInfo(score: number): { label: string; color: string } {
    const info = [
      { label: 'Very Weak', color: 'bg-red-500' },
      { label: 'Weak', color: 'bg-orange-500' },
      { label: 'Fair', color: 'bg-yellow-500' },
      { label: 'Strong', color: 'bg-green-500' },
      { label: 'Very Strong', color: 'bg-green-600' },
    ];
    return info[score] || info[0];
  }
}
