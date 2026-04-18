import { create } from 'zustand';
import { StellarService } from '../services/stellar.service';

interface WalletState {
  address: string | null;
  balance: string;
  isConnected: boolean;
  isDemoMode: boolean;
  connect: () => Promise<void>;
  connectDemo: () => void;
  disconnect: () => void;
  refreshBalance: () => Promise<void>;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  address: null,
  balance: '0',
  isConnected: false,
  isDemoMode: false,

  connect: async () => {
    try {
      console.log('=== WALLET CONNECTION START ===');
      console.log('Step 1: Checking if Freighter is installed...');
      
      const isInstalled = await StellarService.isWalletInstalled();
      console.log('Freighter installed:', isInstalled);
      
      if (!isInstalled) {
        console.log('ERROR: Freighter not found');
        throw new Error('Freighter wallet is not installed');
      }

      console.log('Step 2: Requesting wallet connection...');
      const address = await StellarService.connectWallet();
      console.log('SUCCESS: Wallet address received:', address);
      
      console.log('Step 3: Fetching balance...');
      const balance = await StellarService.getBalance(address);
      console.log('SUCCESS: Balance fetched:', balance);
      
      set({ address, balance, isConnected: true, isDemoMode: false });
      console.log('=== WALLET CONNECTION SUCCESS ===');
    } catch (error) {
      console.error('=== WALLET CONNECTION FAILED ===');
      console.error('Error object:', error);
      console.error('Error message:', error instanceof Error ? error.message : 'Unknown');
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
      throw error;
    }
  },

  connectDemo: () => {
    // Demo mode - wallet olmadan kullan
    const demoAddress = 'GDEMO' + 'X'.repeat(51); // Mock Stellar address
    set({ 
      address: demoAddress, 
      balance: '1000.00', 
      isConnected: true,
      isDemoMode: true 
    });
  },

  disconnect: () => {
    set({
      address: null,
      balance: '0',
      isConnected: false,
      isDemoMode: false,
    });
  },

  refreshBalance: async () => {
    const { address, isDemoMode } = get();
    if (!address) return;
    
    // Demo mode'da balance güncelleme
    if (isDemoMode) {
      return;
    }
    
    try {
      const balance = await StellarService.getBalance(address);
      set({ balance });
    } catch (error) {
      console.error('Balance refresh failed:', error);
    }
  },
}));
