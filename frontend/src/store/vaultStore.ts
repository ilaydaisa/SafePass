import { create } from 'zustand';
import { PasswordRecord } from '../types';
import { VaultService } from '../services/vault.service';

interface VaultState {
  records: PasswordRecord[];
  isLoading: boolean;
  masterPassword: string | null;
  isUnlocked: boolean;
  searchQuery: string;
  selectedCategory: string | null;
  
  setMasterPassword: (password: string) => void;
  clearMasterPassword: () => void;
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
  masterPassword: null,
  isUnlocked: false,
  searchQuery: '',
  selectedCategory: null,

  setMasterPassword: (password: string) => {
    set({ masterPassword: password, isUnlocked: true });
  },

  clearMasterPassword: () => {
    set({ masterPassword: null, isUnlocked: false });
  },

  unlock: async (password: string) => {
    const { EncryptionService } = await import('../utils/encryption');
    
    // İlk kez mi kullanılıyor?
    if (!EncryptionService.hasMasterPassword()) {
      // Yeni master password oluştur
      await EncryptionService.setMasterPasswordHash(password);
      set({ masterPassword: password, isUnlocked: true });
      return true;
    }
    
    // Mevcut password'u kontrol et
    const isValid = await EncryptionService.verifyMasterPassword(password);
    
    if (isValid) {
      set({ masterPassword: password, isUnlocked: true });
      return true;
    }
    
    return false;
  },

  lock: () => {
    set({ masterPassword: null, isUnlocked: false });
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
    const { masterPassword } = get();
    if (!masterPassword) throw new Error('Vault is locked');

    set({ isLoading: true });
    try {
      await VaultService.addRecord(data, masterPassword);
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
    const { masterPassword } = get();
    if (!masterPassword) throw new Error('Vault is locked');
    return VaultService.decryptPassword(record, masterPassword);
  },

  decryptNotes: async (record: PasswordRecord) => {
    const { masterPassword } = get();
    if (!masterPassword) throw new Error('Vault is locked');
    return VaultService.decryptNotes(record, masterPassword);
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
