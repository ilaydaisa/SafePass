export interface PasswordRecord {
  id: string;
  siteName: string;
  username: string;
  encryptedPassword: string;
  encryptedNotes?: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

export enum Plan {
  Free = 0,
  Premium = 1,
}

export interface Subscription {
  plan: Plan;
  expiresAt: number;
  isActive: boolean;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  balance: string;
}

export type Category = 'Social' | 'Email' | 'Banking' | 'Work' | 'Shopping' | 'Other';

export const CATEGORIES: Category[] = ['Social', 'Email', 'Banking', 'Work', 'Shopping', 'Other'];

export const FREE_PLAN_LIMIT = 10;
