export class EncryptionService {
  private static encoder = new TextEncoder();
  private static decoder = new TextDecoder();

  // Master password hash'ini localStorage'a kaydet
  static async setMasterPasswordHash(password: string): Promise<void> {
    const hash = await this.hashPassword(password);
    localStorage.setItem('safepass_master_hash', hash);
  }

  // Master password hash'ini kontrol et
  static async verifyMasterPassword(password: string): Promise<boolean> {
    const storedHash = localStorage.getItem('safepass_master_hash');
    if (!storedHash) return false;
    
    const hash = await this.hashPassword(password);
    return hash === storedHash;
  }

  // Master password var mı kontrol et
  static hasMasterPassword(): boolean {
    return localStorage.getItem('safepass_master_hash') !== null;
  }

  // Password'u hash'le
  private static async hashPassword(password: string): Promise<string> {
    const key = await this.deriveKey(password);
    const exported = await crypto.subtle.exportKey('raw', key);
    return btoa(String.fromCharCode(...new Uint8Array(exported)));
  }

  static async deriveKey(masterPassword: string): Promise<CryptoKey> {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      this.encoder.encode(masterPassword),
      { name: 'PBKDF2' },
      false,
      ['deriveBits', 'deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: this.encoder.encode('safepass-salt-v1'),
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      true,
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
