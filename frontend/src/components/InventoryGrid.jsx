import { Trash2, Refrigerator, Warehouse, Snowflake } from 'lucide-react';

const storageIcons = {
  fridge: Refrigerator,
  pantry: Warehouse,
  freezer: Snowflake,
};

const categoryColors = {
  dairy: 'badge-dairy',
  vegetable: 'badge-vegetable',
  fruit: 'badge-fruit',
  meat: 'badge-meat',
  beverage: 'badge-beverage',
  leftover: 'badge-leftover',
  condiment: 'badge-condiment',
  other: 'badge-other',
};

const categoryEmojis = {
  dairy: '🧀',
  vegetable: '🥦',
  fruit: '🍎',
  meat: '🥩',
  beverage: '🥤',
  leftover: '🍲',
  condiment: '🧂',
  other: '📦',
};

export default function InventoryGrid({ items = [], onRemove, showRemove = true }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <Refrigerator className="w-16 h-16 mx-auto mb-3 opacity-30" />
        <p className="font-medium">No items in inventory</p>
        <p className="text-sm mt-1">Scan your fridge to get started</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((item, index) => {
        const StorageIcon = storageIcons[item.storageLocation] || Refrigerator;
        const emoji = categoryEmojis[item.category] || '📦';

        return (
          <div
            key={`${item.name}-${index}`}
            className="card p-4 group hover:border-primary-200 animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl flex-shrink-0">
                  {emoji}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 text-sm truncate">{item.name}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{item.quantity} {item.unit}</p>
                </div>
              </div>
              {showRemove && onRemove && (
                <button
                  onClick={() => onRemove(item.name)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-all"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 mt-3">
              <span className={`badge ${categoryColors[item.category] || 'badge-other'}`}>
                {item.category}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <StorageIcon className="w-3 h-3" />
                {item.storageLocation}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
