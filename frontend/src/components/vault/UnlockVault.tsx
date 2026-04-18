import { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { useVaultStore } from '../../store/vaultStore';
import { EncryptionService } from '../../utils/encryption';

export default function UnlockVault() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const { unlock } = useVaultStore();

  useEffect(() => {
    setIsFirstTime(!EncryptionService.hasMasterPassword());
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!password) {
      setError('Please enter your master password');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsUnlocking(true);
    try {
      const success = await unlock(password);
      
      if (!success) {
        setError('Incorrect master password');
        setPassword('');
      }
    } catch (error) {
      setError('Failed to unlock vault');
    } finally {
      setIsUnlocking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex p-4 bg-primary-100 rounded-full mb-4">
            <Lock className="text-primary-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {isFirstTime ? 'Create Master Password' : 'Unlock Your Vault'}
          </h2>
          <p className="text-gray-600">
            {isFirstTime 
              ? 'Create a strong master password to secure your vault'
              : 'Enter your master password to access your passwords'}
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-4">
          <Input
            type="password"
            label="Master Password"
            placeholder={isFirstTime ? "Create master password" : "Enter master password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
            autoFocus
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={isUnlocking}
          >
            {isFirstTime ? 'Create Vault' : 'Unlock Vault'}
          </Button>

          {isFirstTime && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
              <p className="font-semibold text-blue-900 mb-2">First Time Setup</p>
              <ul className="text-blue-800 space-y-1 text-xs">
                <li>Choose a strong master password</li>
                <li>At least 6 characters (8+ recommended)</li>
                <li>This password cannot be recovered if forgotten</li>
                <li>Store it in a safe place</li>
              </ul>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
            <p className="font-semibold mb-1">Security Note:</p>
            <p>Never share your master password with anyone. All data is encrypted locally.</p>
          </div>
        </form>
      </div>
    </div>
  );
}
