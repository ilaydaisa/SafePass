import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, CreditCard, ArrowRight } from 'lucide-react';
import WalletStatus from '../components/wallet/WalletStatus';
import SubscriptionBadge from '../components/subscription/SubscriptionBadge';
import Button from '../components/ui/Button';
import { useWalletStore } from '../store/walletStore';
import { useVaultStore } from '../store/vaultStore';
import { useSubscriptionStore } from '../store/subscriptionStore';

export default function Dashboard() {
  const navigate = useNavigate();
  const { address } = useWalletStore();
  const { records, loadRecords } = useVaultStore();
  const { subscription, fetchSubscription } = useSubscriptionStore();

  useEffect(() => {
    if (address) {
      loadRecords();
      fetchSubscription(address);
    }
  }, [address]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="text-primary-600" size={28} />
              <h1 className="text-xl font-bold">SafePass</h1>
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h2>
          <p className="text-gray-600">Manage your passwords and subscription</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Passwords</p>
                <p className="text-3xl font-bold text-gray-900">{records.length}</p>
              </div>
              <div className="p-3 bg-primary-100 rounded-lg">
                <Lock className="text-primary-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Current Plan</p>
                <p className="text-3xl font-bold text-gray-900">
                  {subscription?.plan === 1 ? 'Premium' : 'Free'}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CreditCard className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Storage Used</p>
                <p className="text-3xl font-bold text-gray-900">
                  {subscription?.plan === 1 ? 'No Limit' : `${records.length}/10`}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Shield className="text-blue-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/vault')}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">Password Vault</h3>
                <p className="text-gray-600">View and manage your encrypted passwords</p>
              </div>
              <ArrowRight className="text-primary-600" size={24} />
            </div>
          </div>

          <div className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/subscription')}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">Subscription</h3>
                <p className="text-gray-600">Upgrade to Premium for no limit storage</p>
              </div>
              <ArrowRight className="text-primary-600" size={24} />
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="font-semibold text-yellow-900 mb-2">🔒 Security Notice</h4>
          <p className="text-sm text-yellow-800">
            All passwords are encrypted locally in your browser. Make sure to backup your wallet seed phrase.
            Never share your private keys with anyone.
          </p>
        </div>
      </main>
    </div>
  );
}
