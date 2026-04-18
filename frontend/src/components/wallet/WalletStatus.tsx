import { Wallet, LogOut } from 'lucide-react';
import { useWalletStore } from '../../store/walletStore';
import Button from '../ui/Button';

export default function WalletStatus() {
  const { address, balance, isDemoMode, disconnect } = useWalletStore();

  if (!address) return null;

  const shortAddress = `${address.slice(0, 4)}...${address.slice(-4)}`;

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border">
        <Wallet size={18} className="text-primary-600" />
        <div className="text-sm">
          <div className="font-medium">{shortAddress}</div>
          <div className="text-gray-500">{parseFloat(balance).toFixed(2)} XLM</div>
        </div>
      </div>
      <Button variant="secondary" size="sm" onClick={disconnect}>
        <LogOut size={16} />
      </Button>
    </div>
  );
}
