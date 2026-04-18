import { useState } from 'react';
import { Check, Crown } from 'lucide-react';
import Button from '../ui/Button';
import PaymentModal from './PaymentModal';
import { useSubscriptionStore } from '../../store/subscriptionStore';
import { useWalletStore } from '../../store/walletStore';
import { Plan } from '../../types';

export default function PlanSelector() {
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { subscribe, subscription } = useSubscriptionStore();
  const { address } = useWalletStore();

  const handleSubscribe = (plan: Plan) => {
    console.log('handleSubscribe called, plan:', plan);
    console.log('Current address:', address);
    
    if (!address) {
      alert('Please connect your wallet first');
      return;
    }
    
    // Premium için ödeme modalını göster
    if (plan === Plan.Premium) {
      console.log('Opening payment modal for Premium...');
      setShowPaymentModal(true);
      console.log('showPaymentModal set to true');
      return;
    }
    
    // Free plan için direkt geçiş
    console.log('Switching to Free plan...');
    handleFreePlanSwitch();
  };

  const handleFreePlanSwitch = async () => {
    if (!address) return;
    
    setIsSubscribing(true);
    try {
      await subscribe(address, Plan.Free);
      alert('Successfully downgraded to Free plan!\n\nYou can store up to 10 passwords.');
      window.location.reload();
    } catch (error) {
      console.error('Subscription failed:', error);
      alert('Subscription failed. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const handlePaymentConfirm = async () => {
    console.log('handlePaymentConfirm called');
    if (!address) {
      console.error('No address found');
      return;
    }
    
    console.log('Subscribing to Premium...');
    await subscribe(address, Plan.Premium);
    console.log('Premium subscription activated');
    
    // Modal PaymentModal içinde kapanacak
  };

  const currentPlan = subscription?.plan;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Free Plan */}
      <div className="card border-2 border-gray-200">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold mb-2">Free</h3>
          <div className="text-4xl font-bold text-gray-900">$0</div>
          <div className="text-gray-500">Forever</div>
        </div>
        
        <ul className="space-y-3 mb-6">
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span>Up to 10 passwords</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span>Basic categories</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span>Local encryption</span>
          </li>
        </ul>

        <Button
          variant="secondary"
          className="w-full"
          onClick={() => handleSubscribe(Plan.Free)}
          disabled={currentPlan === Plan.Free || isSubscribing}
        >
          {currentPlan === Plan.Free ? 'Current Plan' : 'Select Free'}
        </Button>
      </div>

      {/* Premium Plan */}
      <div className="card border-2 border-primary-500 relative">
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1">
            <Crown size={16} />
            Popular
          </span>
        </div>

        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold mb-2">Premium</h3>
          <div className="text-4xl font-bold text-primary-600">10 XLM</div>
          <div className="text-gray-500">Per month</div>
        </div>
        
        <ul className="space-y-3 mb-6">
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span className="font-medium">No limit on passwords</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span>All categories</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span>Priority support</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={20} className="text-green-500" />
            <span>Export functionality</span>
          </li>
        </ul>

        <Button
          variant="primary"
          className="w-full"
          onClick={() => handleSubscribe(Plan.Premium)}
          disabled={currentPlan === Plan.Premium || isSubscribing}
          isLoading={isSubscribing}
        >
          {currentPlan === Plan.Premium ? 'Current Plan' : 'Upgrade to Premium'}
        </Button>
      </div>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onConfirm={handlePaymentConfirm}
      />
    </div>
  );
}
