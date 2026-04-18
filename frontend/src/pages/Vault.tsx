import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Plus, ArrowLeft } from 'lucide-react';
import WalletStatus from '../components/wallet/WalletStatus';
import SubscriptionBadge from '../components/subscription/SubscriptionBadge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import AddRecordForm from '../components/vault/AddRecordForm';
import RecordList from '../components/vault/RecordList';
import UnlockVault from '../components/vault/UnlockVault';
import { useWalletStore } from '../store/walletStore';
import { useVaultStore } from '../store/vaultStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useSubscriptionLimit } from '../hooks/useSubscriptionLimit';

export default function Vault() {
  const navigate = useNavigate();
  const [showAddModal, setShowAddModal] = useState(false);
  
  const { address } = useWalletStore();
  const {
    records,
    isUnlocked,
    loadRecords,
    addRecord,
    deleteRecord,
    getFilteredRecords,
  } = useVaultStore();
  const { fetchSubscription } = useSubscriptionStore();
  const { canAddMore, currentCount, remaining, isPremium } = useSubscriptionLimit();

  useEffect(() => {
    if (address) {
      loadRecords();
      fetchSubscription(address);
    }
  }, [address]);

  if (!isUnlocked) {
    return <UnlockVault />;
  }

  const handleAddRecord = async (data: any) => {
    if (!canAddMore) {
      alert('You have reached the limit for free plan. Upgrade to Premium for no limit storage.');
      navigate('/subscription');
      return;
    }

    try {
      await addRecord(data);
      setShowAddModal(false);
    } catch (error) {
      console.error('Add record failed:', error);
      alert('Failed to add password');
    }
  };

  const handleDelete = async (id: string) => {
    await deleteRecord(id);
  };

  const filteredRecords = getFilteredRecords();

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
                <h1 className="text-xl font-bold">Password Vault</h1>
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Your Passwords ({records.length})
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {canAddMore
                  ? 'All passwords are encrypted locally'
                  : 'Upgrade to Premium for no limit storage'}
              </p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2"
              disabled={!canAddMore}
            >
              <Plus size={20} />
              Add Password
            </Button>
          </div>

          <RecordList records={filteredRecords} onDelete={handleDelete} />
        </div>
      </main>

      {/* Add Record Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Password"
      >
        <AddRecordForm
          onSubmit={handleAddRecord}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </div>
  );
}
