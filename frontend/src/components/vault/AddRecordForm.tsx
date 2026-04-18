import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { CATEGORIES } from '../../types';
import { ValidationService } from '../../utils/validation';
import { EncryptionService } from '../../utils/encryption';
import { useSubscriptionLimit } from '../../hooks/useSubscriptionLimit';

interface AddRecordFormProps {
  onSubmit: (data: {
    siteName: string;
    username: string;
    password: string;
    notes?: string;
    category: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export default function AddRecordForm({ onSubmit, onCancel }: AddRecordFormProps) {
  const [formData, setFormData] = useState({
    siteName: '',
    username: '',
    password: '',
    notes: '',
    category: 'Other',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { canAddMore, remaining, isPremium } = useSubscriptionLimit();

  const passwordStrength = EncryptionService.calculatePasswordStrength(formData.password);
  const strengthInfo = EncryptionService.getStrengthInfo(passwordStrength);
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-green-600'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = ValidationService.validatePasswordRecord(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        siteName: formData.siteName,
        username: formData.username,
        password: formData.password,
        notes: formData.notes || undefined,
        category: formData.category,
      });
      
      // Reset form
      setFormData({
        siteName: '',
        username: '',
        password: '',
        notes: '',
        category: 'Other',
      });
      setErrors({});
    } catch (error) {
      console.error('Submit failed:', error);
      alert('Failed to save password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!isPremium && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          <p className="text-yellow-800">
            Free plan: {remaining} password{remaining !== 1 ? 's' : ''} remaining
          </p>
        </div>
      )}
      <Input
        label="Site/App Name"
        placeholder="e.g., Gmail, Facebook"
        value={formData.siteName}
        onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
        error={errors.siteName}
      />

      <Input
        label="Username/Email"
        placeholder="your@email.com"
        value={formData.username}
        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        error={errors.username}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Password
        </label>
        <div className="relative">
          <Input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            error={errors.password}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        
        {formData.password && (
          <div className="mt-2">
            <div className="flex gap-1 mb-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded ${
                    i <= passwordStrength ? strengthColors[passwordStrength] : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-gray-600">Strength: {strengthInfo.label}</p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes (Optional)
        </label>
        <textarea
          placeholder="Additional notes..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          rows={3}
        />
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1" isLoading={isSubmitting}>
          Save Password
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
