import * as StellarSdk from '@stellar/stellar-sdk';

const HORIZON_URL = 'https://horizon-testnet.stellar.org';

export class StellarService {
  private static server = new StellarSdk.Horizon.Server(HORIZON_URL);

  static async isWalletInstalled(): Promise<boolean> {
    try {
      console.log('Checking window object...');
      if (typeof window === 'undefined') {
        console.log('Window is undefined (SSR)');
        return false;
      }
      
      console.log('Checking window.freighter...');
      const hasFreighter = typeof (window as any).freighter !== 'undefined';
      console.log('window.freighter exists:', hasFreighter);
      
      return hasFreighter;
    } catch (error) {
      console.error('Freighter check failed:', error);
      return false;
    }
  }

  static async connectWallet(): Promise<string> {
    try {
      console.log('=== FREIGHTER CONNECTION START ===');
      console.log('Step 1: Checking window.freighter...');
      
      // Freighter extension kontrolü
      if (typeof window === 'undefined') {
        throw new Error('Window object not available');
      }

      // Freighter yüklü mü?
      const freighter = (window as any).freighter;
      console.log('window.freighter:', freighter);
      
      if (!freighter) {
        console.error('Freighter not found in window object');
        throw new Error('Freighter wallet extension is not installed. Please install it from freighter.app');
      }

      console.log('Step 2: Importing Freighter API...');
      let freighterApi;
      try {
        freighterApi = await import('@stellar/freighter-api');
        console.log('Freighter API imported:', freighterApi);
      } catch (importError) {
        console.error('Failed to import Freighter API:', importError);
        throw new Error('Failed to load Freighter API. Please refresh the page.');
      }

      console.log('Step 3: Checking if Freighter is connected...');
      let connected;
      try {
        connected = await freighterApi.isConnected();
        console.log('Freighter isConnected result:', connected);
      } catch (connError) {
        console.error('isConnected check failed:', connError);
        throw new Error('Cannot communicate with Freighter. Make sure it is unlocked.');
      }
      
      if (!connected) {
        throw new Error('Freighter is installed but not connected. Please unlock your Freighter wallet.');
      }

      console.log('Step 4: Requesting public key...');
      let publicKey;
      try {
        publicKey = await freighterApi.getPublicKey();
        console.log('Public key received:', publicKey);
      } catch (keyError) {
        console.error('getPublicKey failed:', keyError);
        throw new Error('Failed to get public key. Please approve the connection in Freighter.');
      }
      
      if (!publicKey) {
        throw new Error('No public key returned from Freighter');
      }

      console.log('=== FREIGHTER CONNECTION SUCCESS ===');
      return publicKey;
    } catch (error) {
      console.error('=== FREIGHTER CONNECTION FAILED ===');
      console.error('Error details:', error);
      throw error;
    }
  }

  static async getBalance(publicKey: string): Promise<string> {
    try {
      const account = await this.server.loadAccount(publicKey);
      const xlmBalance = account.balances.find(
        (balance: any) => balance.asset_type === 'native'
      );
      return xlmBalance ? xlmBalance.balance : '0';
    } catch (error) {
      console.error('Error fetching balance:', error);
      return '0';
    }
  }

  static async sendPayment(
    amount: string,
    destinationAddress: string,
    memo?: string
  ): Promise<string> {
    try {
      console.log('=== PAYMENT START ===');
      console.log('Amount:', amount, 'XLM');
      console.log('Destination:', destinationAddress);
      console.log('Memo:', memo);

      // Freighter API'yi import et
      const freighterApi = await import('@stellar/freighter-api');
      
      // Kullanıcının public key'ini al
      const sourcePublicKey = await freighterApi.getPublicKey();
      console.log('Source address:', sourcePublicKey);

      // Kaynak hesabı yükle
      const sourceAccount = await this.server.loadAccount(sourcePublicKey);
      
      // Transaction oluştur
      const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: StellarSdk.Networks.TESTNET,
      })
        .addOperation(
          StellarSdk.Operation.payment({
            destination: destinationAddress,
            asset: StellarSdk.Asset.native(),
            amount: amount,
          })
        )
        .setTimeout(180);

      // Memo ekle
      if (memo) {
        transaction.addMemo(StellarSdk.Memo.text(memo));
      }

      const builtTransaction = transaction.build();
      
      // Transaction'ı XDR formatına çevir
      const xdr = builtTransaction.toXDR();
      console.log('Transaction XDR created');

      // Freighter ile imzala
      console.log('Requesting signature from Freighter...');
      const signedXdr = await freighterApi.signTransaction(xdr, {
        network: 'TESTNET',
        networkPassphrase: StellarSdk.Networks.TESTNET,
      });
      console.log('Transaction signed');

      // İmzalı transaction'ı gönder
      console.log('Submitting transaction to network...');
      const transactionToSubmit = StellarSdk.TransactionBuilder.fromXDR(
        signedXdr,
        StellarSdk.Networks.TESTNET
      );
      
      const response = await this.server.submitTransaction(transactionToSubmit);
      console.log('Transaction submitted successfully');
      console.log('Transaction hash:', response.hash);
      console.log('=== PAYMENT SUCCESS ===');

      return response.hash;
    } catch (error) {
      console.error('=== PAYMENT FAILED ===');
      console.error('Payment error:', error);
      throw error;
    }
  }
}
