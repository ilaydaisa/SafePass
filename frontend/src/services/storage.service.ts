import Dexie, { Table } from 'dexie';
import { PasswordRecord } from '../types';

class VaultDatabase extends Dexie {
  records!: Table<PasswordRecord, string>;

  constructor() {
    super('SafePassDB');
    
    this.version(1).stores({
      records: 'id, siteName, category, createdAt, updatedAt',
    });
  }
}

const db = new VaultDatabase();

export class StorageService {
  static async saveRecord(record: PasswordRecord): Promise<void> {
    await db.records.put(record);
  }

  static async saveRecords(records: PasswordRecord[]): Promise<void> {
    await db.records.bulkPut(records);
  }

  static async getAllRecords(): Promise<PasswordRecord[]> {
    return db.records.toArray();
  }

  static async getRecord(id: string): Promise<PasswordRecord | undefined> {
    return db.records.get(id);
  }

  static async deleteRecord(id: string): Promise<void> {
    await db.records.delete(id);
  }

  static async searchRecords(query: string): Promise<PasswordRecord[]> {
    const lowerQuery = query.toLowerCase();
    return db.records
      .filter(record => 
        record.siteName.toLowerCase().includes(lowerQuery) ||
        record.username.toLowerCase().includes(lowerQuery)
      )
      .toArray();
  }

  static async getRecordsByCategory(category: string): Promise<PasswordRecord[]> {
    return db.records.where('category').equals(category).toArray();
  }

  static async getRecordCount(): Promise<number> {
    return db.records.count();
  }

  static async clearAll(): Promise<void> {
    await db.records.clear();
  }
}
