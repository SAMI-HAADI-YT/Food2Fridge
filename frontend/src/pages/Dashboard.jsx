import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFridge } from '../context/FridgeContext';
import {
  ScanLine, Receipt, UtensilsCrossed, Refrigerator,
  ArrowRight, Sparkles
} from 'lucide-react';
import InventoryGrid from '../components/InventoryGrid';
import ExpiryAlerts from '../components/ExpiryAlerts';
import WeeklyPlanner from '../components/WeeklyPlanner';

const quickActions = [
  {
    to: '/scan',
    icon: ScanLine,
    label: 'Scan Fridge',
    desc: 'Detect ingredients',
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    to: '/bill',
    icon: Receipt,
    label: 'Scan Bill',
    desc: 'Track purchases',
    gradient: 'from-purple-500 to-purple-600',
  },
  {
    to: '/recipes',
    icon: UtensilsCrossed,
    label: 'Get Recipes',
    desc: 'AI suggestions',
    gradient: 'from-accent-500 to-accent-600',
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { inventory, fetchInventory, removeItem, loading } = useFridge();

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="page-container">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening in your kitchen</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group card p-5 flex items-center gap-4 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${action.gradient} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{action.label}</h3>
                <p className="text-xs text-gray-400">{action.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
            </Link>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Inventory */}
        <div className="lg:col-span-2 space-y-6">
          {/* Inventory section */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Refrigerator className="w-5 h-5 text-primary-500" />
                My Fridge ({inventory.length} items)
              </h2>
              <Link to="/scan" className="text-sm text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
                <ScanLine className="w-4 h-4" />
                Scan
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <InventoryGrid items={inventory.slice(0, 8)} onRemove={removeItem} />
            )}
            {inventory.length > 8 && (
              <div className="text-center mt-4">
                <Link to="/scan" className="text-sm text-primary-600 font-medium hover:text-primary-700">
                  View all {inventory.length} items →
                </Link>
              </div>
            )}
          </div>

          {/* Weekly Planner */}
          <WeeklyPlanner inventoryItems={inventory} />
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Expiry Alerts */}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Expiry Alerts
            </h2>
            <ExpiryAlerts compact />
          </div>

          {/* Tips card */}
          <div className="card p-6 gradient-card">
            <h3 className="font-bold text-gray-800 mb-2">💡 Quick Tip</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Scan your grocery receipts to automatically track expiry dates and
              get notified before food goes bad. Save money and reduce waste!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
