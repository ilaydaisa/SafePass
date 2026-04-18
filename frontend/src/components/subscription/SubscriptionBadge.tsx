import { Crown } from 'lucide-react';
import { useSubscriptionStore } from '../../store/subscriptionStore';

export default function SubscriptionBadge() {
  const { isPremium } = useSubscriptionStore();

  if (!isPremium()) return null;

  return (
    <div className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-full text-sm font-medium">
      <Crown size={16} />
      Premium
    </div>
  );
}
