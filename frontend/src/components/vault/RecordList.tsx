import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import RecordCard from './RecordCard';
import Modal from '../ui/Modal';
import RecordDetail from './RecordDetail';
import { PasswordRecord, CATEGORIES } from '../../types';
import { useVaultStore } from '../../store/vaultStore';

interface RecordListProps {
  records: PasswordRecord[];
  onDelete: (id: string) => void;
}

export default function RecordList({ records, onDelete }: RecordListProps) {
  const [selectedRecord, setSelectedRecord] = useState<PasswordRecord | null>(null);
  const { searchQuery, setSearchQuery, selectedCategory, setSelectedCategory } = useVaultStore();

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search passwords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Records Grid */}
      {records.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No passwords found</p>
          <p className="text-sm mt-2">Add your first password to get started</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {records.map((record) => (
            <RecordCard
              key={record.id}
              record={record}
              onClick={() => setSelectedRecord(record)}
              onDelete={() => onDelete(record.id)}
            />
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        title="Password Details"
      >
        {selectedRecord && (
          <RecordDetail
            record={selectedRecord}
            onClose={() => setSelectedRecord(null)}
          />
        )}
      </Modal>
    </div>
  );
}
