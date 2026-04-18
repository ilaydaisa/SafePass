import { create } from 'zustand';
import { ContractService, Subscription } from '../services/contract.service';
import { Plan } from '../types';

interface SubscriptionState {
  subscription: Subscription | null;
  isLoading: boolean;
  fetchSubscription: (userAddress: string) => Promise<void>;
  subscribe: (userAddress: string, plan: Plan) => Promise<void>;
  isPremium: () => boolean;
  canAddMoreRecords: (currentCount: number) => boolean;
}

const FREE_PLAN_LIMIT = 10;

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscription: null,
  isLoading: false,

  fetchSubscription: async (userAddress: string) => {
    set({ isLoading: true });
    try {
      // Local storage'dan oku
      const stored = localStorage.getItem('subscription');
      
      if (stored) {
        const subscription = JSON.parse(stored) as Subscription;
        
        // Expiry kontrolü
        if (Date.now() < subscription.expiresAt) {
          set({ subscription, isLoading: false });
          console.log('Subscription loaded from storage:', subscription);
          return;
        }
      }
      
      // Yoksa veya süresi dolmuşsa Free plan
      const defaultSubscription: Subscription = {
        plan: Plan.Free,
        expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
        isActive: true,
      };
      
      localStorage.setItem('subscription', JSON.stringify(defaultSubscription));
      set({ subscription: defaultSubscription, isLoading: false });
      console.log('Default subscription created:', defaultSubscription);
    } catch (error) {
      console.error('Fetch subscription failed:', error);
      set({ isLoading: false });
    }
  },

  subscribe: async (userAddress: string, plan: Plan) => {
    set({ isLoading: true });
    try {
      console.log('Subscribing to plan:', plan);
      
      // Mock subscription - gerçek blockchain yerine local state
      const newSubscription: Subscription = {
        plan: plan,
        expiresAt: plan === Plan.Premium 
          ? Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
          : Date.now() + 365 * 24 * 60 * 60 * 1000, // 1 year for free
        isActive: true,
      };
      
      // Local storage'a kaydet
      localStorage.setItem('subscription', JSON.stringify(newSubscription));
      
      set({ subscription: newSubscription, isLoading: false });
      console.log('Subscription updated successfully:', newSubscription);
    } catch (error) {
      console.error('Subscribe failed:', error);
      set({ isLoading: false });
      throw error;
    }
  },

  isPremium: () => {
    const { subscription } = get();
    if (!subscription) return false;
    
    return (
      subscription.plan === Plan.Premium &&
      subscription.isActive &&
      Date.now() < subscription.expiresAt
    );
  },

  canAddMoreRecords: (currentCount: number) => {
    const { subscription } = get();
    if (!subscription) return currentCount < FREE_PLAN_LIMIT;
    
    if (subscription.plan === Plan.Premium) return true;
    return currentCount < FREE_PLAN_LIMIT;
  },
}));
