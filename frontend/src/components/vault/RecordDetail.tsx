import { useState, useEffect } from 'react';
import { Eye, EyeOff, Copy, Check } from 'lucide-react';
import { PasswordRecord } from '../../types';
import Button from '../ui/Button';
import { useWalletStore } from '../../store/walletStore';
import { useVaultStore } from '../../store/vaultStore';

interface RecordDetailProps {
  record: PasswordRecord;
  onClose: () => void;
}

export default function RecordDetail({ record, onClose }: RecordDetailProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [decryptedPassword, setDecryptedPassword] = useState<string>('');
  const [decryptedNotes, setDecryptedNotes] = useState<string>('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  const { encryptionKey } = useWalletStore();
  const { decryptPassword, decryptNotes } = useVaultStore();

  useEffect(() => {
    if (encryptionKey) {
      handleDecrypt();
    }
  }, [encryptionKey]);

  const handleDecrypt = async () => {
    if (!encryptionKey) return;
    
    setIsDecrypting(true);
    try {
      const password = await decryptPassword(record.encryptedPassword, encryptionKey);
      setDecryptedPassword(password);
      
      if (record.encryptedNotes) {
        const notes = await decryptNotes(record.encryptedNotes, encryptionKey);
        setDecryptedNotes(notes);
      }
    } catch (error) {
      console.error('Decryption failed:', error);
      alert('Failed to decrypt password');
    } finally {
      setIsDecrypting(false);
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
      
      // Clear clipboard after 30 seconds for security
      setTimeout(() => {
        navigator.clipboard.writeText('');
      }, 30000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Site/App Name
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1 px-4 py-2 bg-gray-50 rounded-lg">
            {record.siteName}
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => copyToClipboard(record.siteName, 'site')}
          >
            {copiedField === 'site' ? <Check size={16} /> : <Copy size={16} />}
          </Button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Username/Email
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1 px-4 py-2 bg-gray-50 rounded-lg">
            {record.username}
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => copyToClipboard(record.username, 'username')}
          >
            {copiedField === 'username' ? <Check size={16} /> : <Copy size={16} />}
          </Button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1 px-4 py-2 bg-gray-50 rounded-lg font-mono">
            {isDecrypting ? (
              'Decrypting...'
            ) : showPassword ? (
              decryptedPassword
            ) : (
              '••••••••••••'
            )}
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => copyToClipboard(decryptedPassword, 'password')}
            disabled={!decryptedPassword}
          >
            {copiedField === 'password' ? <Check size={16} /> : <Copy size={16} />}
          </Button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Category
        </label>
        <div className="px-4 py-2 bg-gray-50 rounded-lg">
          {record.category}
        </div>
      </div>

      {decryptedNotes && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <div className="px-4 py-2 bg-gray-50 rounded-lg whitespace-pre-wrap">
            {decryptedNotes}
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500 pt-4 border-t">
        <div>Created: {new Date(record.createdAt).toLocaleString()}</div>
        <div>Updated: {new Date(record.updatedAt).toLocaleString()}</div>
      </div>

      <Button variant="secondary" className="w-full" onClick={onClose}>
        Close
      </Button>
    </div>
  );
}
