import { Lock, Trash2 } from 'lucide-react';
import { PasswordRecord } from '../../types';

interface RecordCardProps {
  record: PasswordRecord;
  onClick: () => void;
  onDelete: () => void;
}

export default function RecordCard({ record, onClick, onDelete }: RecordCardProps) {
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Social: 'bg-blue-100 text-blue-700',
      Email: 'bg-purple-100 text-purple-700',
      Banking: 'bg-green-100 text-green-700',
      Work: 'bg-orange-100 text-orange-700',
      Shopping: 'bg-pink-100 text-pink-700',
      Other: 'bg-gray-100 text-gray-700',
    };
    return colors[category] || colors.Other;
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this password?')) {
      onDelete();
    }
  };

  return (
    <div
      onClick={onClick}
      className="card hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Lock size={20} className="text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{record.siteName}</h3>
            <p className="text-sm text-gray-600 truncate">{record.username}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-xs px-2 py-1 rounded ${getCategoryColor(record.category)}`}>
                {record.category}
              </span>
              <span className="text-xs text-gray-500">
                {new Date(record.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
