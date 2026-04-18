import { useState } from 'react';
import { CreditCard, Check, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { StellarService } from '../../services/stellar.service';
import { PAYMENT_RECIPIENT_ADDRESS, SUBSCRIPTION_PRICES } from '../../utils/constants';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function PaymentModal({ isOpen, onClose, onConfirm }: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'confirm' | 'processing' | 'success' | 'error'>('confirm');
  const [errorMessage, setErrorMessage] = useState('');
  const [txHash, setTxHash] = useState('');

  const handleConfirm = async () => {
    setStep('processing');
    setIsProcessing(true);
    setErrorMessage('');
    
    try {
      console.log('Starting payment process...');
      
      // PAYMENT_RECIPIENT_ADDRESS kontrolü
      if (PAYMENT_RECIPIENT_ADDRESS.startsWith('GXXXX')) {
        console.log('Demo mode: Using simulated payment');
        // Demo ödeme simülasyonu
        await new Promise(resolve => setTimeout(resolve, 2000));
        const hash = 'demo_tx_' + Date.now();
        setTxHash(hash);
      } else {
        console.log('Real payment mode: Connecting to Freighter...');
        
        // Freighter bağlantısını kontrol et
        const freighterApi = await import('@stellar/freighter-api');
        const isConnected = await freighterApi.isConnected();
        
        if (!isConnected) {
          throw new Error('Freighter wallet is not connected. Please unlock your Freighter wallet and try again.');
        }
        
        // Gerçek Stellar ödeme işlemi
        console.log('Sending payment via Freighter...');
        const hash = await StellarService.sendPayment(
          SUBSCRIPTION_PRICES.PREMIUM.toString(),
          PAYMENT_RECIPIENT_ADDRESS,
          'SafePass Premium Subscription'
        );
        
        console.log('Payment successful, hash:', hash);
        setTxHash(hash);
      }
      
      // Premium'u aktif et
      await onConfirm();
      setStep('success');
      
      // Auto close after success
      setTimeout(() => {
        onClose();
        setStep('confirm');
        window.location.reload();
      }, 3000);
    } catch (error: any) {
      console.error('Payment failed:', error);
      
      let errorMsg = 'Payment failed. Please try again.';
      
      if (error.message.includes('Freighter')) {
        errorMsg = error.message;
      } else if (error.message.includes('User declined')) {
        errorMsg = 'Payment cancelled. You declined the transaction in Freighter.';
      } else if (error.message.includes('Insufficient')) {
        errorMsg = 'Insufficient XLM balance. Please add funds to your wallet.';
      }
      
      setErrorMessage(errorMsg);
      setStep('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetry = () => {
    setStep('confirm');
    setErrorMessage('');
    setTxHash('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Premium Subscription Payment">
      {step === 'confirm' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-primary-50 to-blue-50 p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-gray-900">Premium Plan</h3>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary-600">10 XLM</div>
                <div className="text-sm text-gray-600">per month</div>
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Check size={16} className="text-green-500" />
                <span>No limit on password storage</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={16} className="text-green-500" />
                <span>All categories</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={16} className="text-green-500" />
                <span>Priority support</span>
              </div>
              <div className="flex items-center gap-2">
                <Check size={16} className="text-green-500" />
                <span>Export functionality</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Payment:</strong> You will be charged 10 XLM for Premium subscription. 
              Click "Confirm Payment" to proceed with the transaction.
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleConfirm}
              className="flex-1 flex items-center justify-center gap-2"
              isLoading={isProcessing}
            >
              <CreditCard size={20} />
              Confirm Payment
            </Button>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {step === 'processing' && (
        <div className="text-center py-12">
          <div className="inline-flex p-4 bg-primary-100 rounded-full mb-4 animate-pulse">
            <CreditCard className="text-primary-600" size={48} />
          </div>
          <h3 className="text-xl font-semibold mb-2">Processing Payment...</h3>
          <p className="text-gray-600">Please approve the transaction in Freighter</p>
          <p className="text-sm text-gray-500 mt-2">This may take a few seconds</p>
        </div>
      )}

      {step === 'success' && (
        <div className="text-center py-12">
          <div className="inline-flex p-4 bg-green-100 rounded-full mb-4">
            <Check className="text-green-600" size={48} />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-green-600">Payment Successful!</h3>
          <p className="text-gray-600 mb-4">Your Premium subscription is now active</p>
          {txHash && (
            <a
              href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary-600 hover:underline"
            >
              View transaction on Stellar Expert
            </a>
          )}
        </div>
      )}

      {step === 'error' && (
        <div className="text-center py-12">
          <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
            <AlertCircle className="text-red-600" size={48} />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-red-600">Payment Failed</h3>
          <p className="text-gray-600 mb-4">{errorMessage}</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={handleRetry}>
              Try Again
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
