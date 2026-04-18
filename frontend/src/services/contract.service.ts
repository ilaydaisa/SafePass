import { Plan } from '../types';

export interface Subscription {
  plan: Plan;
  expiresAt: number;
  isActive: boolean;
}

export class ContractService {
  static async subscribe(userPublicKey: string, plan: Plan): Promise<string> {
    console.log('Subscribe:', userPublicKey, plan);
    return 'mock-tx-hash';
  }

  static async getSubscription(userPublicKey: string): Promise<Subscription | null> {
    return {
      plan: Plan.Free,
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      isActive: true,
    };
  }

  static async isPremium(userPublicKey: string): Promise<boolean> {
    const subscription = await this.getSubscription(userPublicKey);
    if (!subscription) return false;
    
    return (
      subscription.plan === Plan.Premium &&
      subscription.isActive &&
      Date.now() < subscription.expiresAt
    );
  }

  static getPremiumPrice(): string {
    return '10';
  }
}
