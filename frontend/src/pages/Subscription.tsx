import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import WalletStatus from '../components/wallet/WalletStatus';
import SubscriptionBadge from '../components/subscription/SubscriptionBadge';
import PlanSelector from '../components/subscription/PlanSelector';
import { useWalletStore } from '../store/walletStore';
import { useSubscriptionStore } from '../store/subscriptionStore';

export default function Subscription() {
  const navigate = useNavigate();
  const { address } = useWalletStore();
  const { subscription, fetchSubscription } = useSubscriptionStore();

  useEffect(() => {
    if (address) {
      fetchSubscription(address);
    }
  }, [address]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/dashboard')} className="text-gray-600 hover:text-gray-900">
                <ArrowLeft size={24} />
              </button>
              <div className="flex items-center gap-2">
                <Shield className="text-primary-600" size={28} />
                <h1 className="text-xl font-bold">Subscription</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <SubscriptionBadge />
              <WalletStatus />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Choose Your Plan
            </h2>
            <p className="text-gray-600">
              Upgrade to Premium for no limit password storage
            </p>
          </div>

          <PlanSelector />

          {/* Current Subscription Info */}
          {subscription && (
            <div className="mt-8 card">
              <h3 className="font-semibold text-lg mb-4">Current Subscription</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Plan:</span>
                  <span className="font-medium">
                    {subscription.plan === 1 ? 'Premium' : 'Free'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium ${subscription.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {subscription.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                {subscription.plan === 1 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expires:</span>
                    <span className="font-medium">
                      {new Date(subscription.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FAQ */}
          <div className="mt-12 card">
            <h3 className="font-semibold text-lg mb-4">Frequently Asked Questions</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-1">How does payment work?</h4>
                <p className="text-sm text-gray-600">
                  Payments are processed on the Stellar blockchain using XLM. Connect your Freighter wallet to subscribe.
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-1">Can I cancel anytime?</h4>
                <p className="text-sm text-gray-600">
                  Yes, you can downgrade to the free plan at any time. Your data will remain encrypted and accessible.
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-1">Is my data secure?</h4>
                <p className="text-sm text-gray-600">
                  All passwords are encrypted locally in your browser before storage. We never have access to your unencrypted data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
