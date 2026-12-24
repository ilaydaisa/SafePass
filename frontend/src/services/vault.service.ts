import { StorageService } from './storage.service';
import { EncryptionService } from '../utils/encryption';
import { PasswordRecord } from '../types';

export class VaultService {
  static async addRecord(
    data: {
      siteName: string;
      username: string;
      password: string;
      notes?: string;
      category: string;
    },
    key: CryptoKey
  ): Promise<PasswordRecord> {
    const encryptedPassword = await EncryptionService.encrypt(data.password, key);
    const encryptedNotes = data.notes
      ? await EncryptionService.encrypt(data.notes, key)
      : undefined;

    const record: PasswordRecord = {
      id: crypto.randomUUID(),
      siteName: data.siteName,
      username: data.username,
      encryptedPassword,
      encryptedNotes,
      category: data.category,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await StorageService.saveRecord(record);
    return record;
  }

  static async getAllRecords(): Promise<PasswordRecord[]> {
    return StorageService.getAllRecords();
  }

  static async getRecord(id: string): Promise<PasswordRecord | undefined> {
    return StorageService.getRecord(id);
  }

  static async decryptPassword(
    record: PasswordRecord,
    key: CryptoKey
  ): Promise<string> {
    return EncryptionService.decrypt(record.encryptedPassword, key);
  }

  static async decryptNotes(
    record: PasswordRecord,
    key: CryptoKey
  ): Promise<string> {
    if (!record.encryptedNotes) return '';
    return EncryptionService.decrypt(record.encryptedNotes, key);
  }

  static async deleteRecord(id: string): Promise<void> {
    return StorageService.deleteRecord(id);
  }

  static async searchRecords(query: string): Promise<PasswordRecord[]> {
    return StorageService.searchRecords(query);
  }

  static async getRecordCount(): Promise<number> {
    return StorageService.getRecordCount();
  }

  // Kasayı açar, ilk kullanımda oluşturur. Şifre yanlışsa null döndürür.
  static async unlock(masterPassword: string): Promise<CryptoKey | null> {
    if (EncryptionService.hasLegacyVault()) {
      return this.migrateLegacyVault(masterPassword);
    }
    if (!EncryptionService.hasMasterPassword()) {
      return EncryptionService.createVault(masterPassword);
    }
    return EncryptionService.openVault(masterPassword);
  }

  // Eski kasadaki kayıtları yeni anahtarla yeniden şifreler. Eski hash en son
  // silinir; işlem yarıda kalırsa bir sonraki açılışta güvenle tekrarlanır.
  private static async migrateLegacyVault(masterPassword: string): Promise<CryptoKey | null> {
    const oldKey = await EncryptionService.openLegacyVault(masterPassword);
    if (!oldKey) return null;

    const newKey =
      (await EncryptionService.openVault(masterPassword)) ??
      (await EncryptionService.createVault(masterPassword));

    const reencrypt = async (value: string): Promise<string> => {
      try {
        await EncryptionService.decrypt(value, newKey);
        return value; // önceki denemede taşınmış
      } catch {
        const plaintext = await EncryptionService.decrypt(value, oldKey);
        return EncryptionService.encrypt(plaintext, newKey);
      }
    };

    const records = await StorageService.getAllRecords();
    const migrated = await Promise.all(
      records.map(async (record) => ({
        ...record,
        encryptedPassword: await reencrypt(record.encryptedPassword),
        encryptedNotes: record.encryptedNotes
          ? await reencrypt(record.encryptedNotes)
          : undefined,
      }))
    );

    await StorageService.saveRecords(migrated);
    EncryptionService.clearLegacyVault();
    return newKey;
  }
}
