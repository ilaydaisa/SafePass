import { useSubscriptionStore } from '../store/subscriptionStore';
import { useVaultStore } from '../store/vaultStore';

const FREE_PLAN_LIMIT = 10;

export function useSubscriptionLimit() {
  const { isPremium } = useSubscriptionStore();
  const { records } = useVaultStore();

  const currentCount = records.length;
  const limit = isPremium() ? Infinity : FREE_PLAN_LIMIT;
  const canAddMore = currentCount < limit;
  const remaining = isPremium() ? Infinity : Math.max(0, limit - currentCount);

  return {
    currentCount,
    limit,
    canAddMore,
    remaining,
    isPremium: isPremium(),
    isAtLimit: !canAddMore,
  };
}
