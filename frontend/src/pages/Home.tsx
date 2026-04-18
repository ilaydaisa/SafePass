import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Zap, Check } from 'lucide-react';
import WalletConnect from '../components/wallet/WalletConnect';
import { useWalletStore } from '../store/walletStore';
import { useEffect } from 'react';

export default function Home() {
  const navigate = useNavigate();
  const { isConnected } = useWalletStore();

  useEffect(() => {
    if (isConnected) {
      navigate('/dashboard');
    }
  }, [isConnected, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="text-primary-600" size={32} />
            <h1 className="text-2xl font-bold text-gray-900">SafePass</h1>
          </div>
          <WalletConnect />
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Secure Password Manager
            <br />
            <span className="text-primary-600">Encrypted & Safe</span>
          </h2>
          <p className="text-xl text-gray-600 mb-12">
            Store your passwords with military-grade encryption. 
            Your data stays secure and private.
          </p>
          <WalletConnect />
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 max-w-5xl mx-auto">
          <div className="card text-center">
            <div className="inline-flex p-4 bg-primary-100 rounded-full mb-4">
              <Lock className="text-primary-600" size={32} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Client-Side Encryption</h3>
            <p className="text-gray-600">
              All passwords encrypted locally in your browser. Never stored in plain text.
            </p>
          </div>

          <div className="card text-center">
            <div className="inline-flex p-4 bg-primary-100 rounded-full mb-4">
              <Zap className="text-primary-600" size={32} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Blockchain Powered</h3>
            <p className="text-gray-600">
              Decentralized subscription management with blockchain technology.
            </p>
          </div>

          <div className="card text-center">
            <div className="inline-flex p-4 bg-primary-100 rounded-full mb-4">
              <Shield className="text-primary-600" size={32} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Your Data, Your Control</h3>
            <p className="text-gray-600">
              No servers. No tracking. Your vault stays in your browser.
            </p>
          </div>
        </div>

        {/* Pricing Preview */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-10">Simple Pricing</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card">
              <h4 className="text-2xl font-bold mb-4">Free</h4>
              <div className="text-4xl font-bold text-gray-900 mb-6">$0</div>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <Check className="text-green-500" size={20} />
                  <span>Up to 10 passwords</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="text-green-500" size={20} />
                  <span>Basic categories</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="text-green-500" size={20} />
                  <span>Local encryption</span>
                </li>
              </ul>
            </div>

            <div className="card border-2 border-primary-500">
              <h4 className="text-2xl font-bold mb-4">Premium</h4>
              <div className="text-4xl font-bold text-primary-600 mb-6">10 XLM/mo</div>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <Check className="text-green-500" size={20} />
                  <span>No limit on passwords</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="text-green-500" size={20} />
                  <span>All categories</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="text-green-500" size={20} />
                  <span>Priority support</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-20 border-t">
        <div className="text-center text-gray-600">
          <p>Built with security and privacy in mind</p>
          <p className="text-sm mt-2">Your passwords, your control</p>
        </div>
      </footer>
    </div>
  );
}
