import { create } from 'zustand';
import { PasswordRecord } from '../types';
import { VaultService } from '../services/vault.service';

interface VaultState {
  records: PasswordRecord[];
  isLoading: boolean;
  encryptionKey: CryptoKey | null;
  isUnlocked: boolean;
  searchQuery: string;
  selectedCategory: string | null;
  
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;
  
  loadRecords: () => Promise<void>;
  addRecord: (data: {
    siteName: string;
    username: string;
    password: string;
    notes?: string;
    category: string;
  }) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  decryptPassword: (record: PasswordRecord) => Promise<string>;
  decryptNotes: (record: PasswordRecord) => Promise<string>;
  
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  getFilteredRecords: () => PasswordRecord[];
}

export const useVaultStore = create<VaultState>((set, get) => ({
  records: [],
  isLoading: false,
  encryptionKey: null,
  isUnlocked: false,
  searchQuery: '',
  selectedCategory: null,

  unlock: async (password: string) => {
    const encryptionKey = await VaultService.unlock(password);
    if (!encryptionKey) return false;

    // Eski kasa taşınmış olabilir, kayıtları yeniden oku
    await get().loadRecords();
    set({ encryptionKey, isUnlocked: true });
    return true;
  },

  lock: () => {
    set({ encryptionKey: null, isUnlocked: false });
  },

  loadRecords: async () => {
    set({ isLoading: true });
    try {
      const records = await VaultService.getAllRecords();
      set({ records, isLoading: false });
    } catch (error) {
      console.error('Load records failed:', error);
      set({ isLoading: false });
    }
  },

  addRecord: async (data) => {
    const { encryptionKey } = get();
    if (!encryptionKey) throw new Error('Vault is locked');

    set({ isLoading: true });
    try {
      await VaultService.addRecord(data, encryptionKey);
      await get().loadRecords();
    } catch (error) {
      console.error('Add record failed:', error);
      set({ isLoading: false });
      throw error;
    }
  },

  deleteRecord: async (id: string) => {
    try {
      await VaultService.deleteRecord(id);
      await get().loadRecords();
    } catch (error) {
      console.error('Delete record failed:', error);
      throw error;
    }
  },

  decryptPassword: async (record: PasswordRecord) => {
    const { encryptionKey } = get();
    if (!encryptionKey) throw new Error('Vault is locked');
    return VaultService.decryptPassword(record, encryptionKey);
  },

  decryptNotes: async (record: PasswordRecord) => {
    const { encryptionKey } = get();
    if (!encryptionKey) throw new Error('Vault is locked');
    return VaultService.decryptNotes(record, encryptionKey);
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  setSelectedCategory: (category: string | null) => {
    set({ selectedCategory: category });
  },

  getFilteredRecords: () => {
    const { records, searchQuery, selectedCategory } = get();
    
    let filtered = records;

    if (selectedCategory) {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        r =>
          r.siteName.toLowerCase().includes(query) ||
          r.username.toLowerCase().includes(query)
      );
    }

    return filtered;
  },
}));
