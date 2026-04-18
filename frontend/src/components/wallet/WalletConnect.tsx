import { useState } from 'react';
import { Wallet } from 'lucide-react';
import Button from '../ui/Button';
import { useWalletStore } from '../../store/walletStore';
import { useNavigate } from 'react-router-dom';

export default function WalletConnect() {
  const [isConnecting, setIsConnecting] = useState(false);
  const { connect, connectDemo } = useWalletStore();
  const navigate = useNavigate();

  const handleConnect = async () => {
    setIsConnecting(true);
    
    try {
      console.log('Trying to connect Freighter...');
      await connect();
      console.log('Wallet connected successfully');
      alert('Wallet connected successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Wallet connection failed:', error);
      
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.log('Error details:', errorMsg);
      
      const useDemo = confirm(
        'Wallet Connection Failed\n\n' +
        'Freighter wallet could not be connected.\n\n' +
        'Click OK to continue with Demo Mode\n' +
        'Click Cancel to try installing Freighter'
      );
      
      if (useDemo) {
        connectDemo();
        navigate('/dashboard');
      } else {
        window.open('https://www.freighter.app/', '_blank');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDemoMode = () => {
    console.log('Demo Mode activated');
    connectDemo();
    navigate('/dashboard');
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        onClick={handleDemoMode}
        className="flex items-center justify-center gap-2"
      >
        <Wallet size={20} />
        Connect Wallet
      </Button>
    </div>
  );
}
