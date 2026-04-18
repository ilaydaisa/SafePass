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
    masterPassword: string
  ): Promise<PasswordRecord> {
    const key = await EncryptionService.deriveKey(masterPassword);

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
    masterPassword: string
  ): Promise<string> {
    const key = await EncryptionService.deriveKey(masterPassword);
    return EncryptionService.decrypt(record.encryptedPassword, key);
  }

  static async decryptNotes(
    record: PasswordRecord,
    masterPassword: string
  ): Promise<string> {
    if (!record.encryptedNotes) return '';
    const key = await EncryptionService.deriveKey(masterPassword);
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

  static async verifyMasterPassword(
    record: PasswordRecord,
    masterPassword: string
  ): Promise<boolean> {
    try {
      await this.decryptPassword(record, masterPassword);
      return true;
    } catch {
      return false;
    }
  }
}
