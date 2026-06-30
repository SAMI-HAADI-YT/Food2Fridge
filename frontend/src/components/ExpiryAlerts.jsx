import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, CheckCircle, Loader2 } from 'lucide-react';
import api from '../api/axios';

export default function ExpiryAlerts({ compact = false }) {
  const [alerts, setAlerts] = useState({ urgent: [], soon: [], ok: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/api/expiry/alerts');
      setAlerts(res.data);
    } catch (err) {
      console.error('Failed to fetch expiry alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  const totalAlerts = alerts.urgent.length + alerts.soon.length;

  if (totalAlerts === 0 && compact) return null;

  if (totalAlerts === 0) {
    return (
      <div className="card p-5 text-center">
        <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
        <p className="text-sm font-medium text-gray-600">All items are fresh! ✨</p>
        <p className="text-xs text-gray-400 mt-1">No items expiring soon</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Urgent items */}
      {alerts.urgent.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <h4 className="text-sm font-bold text-red-800">
              Expiring Soon ({alerts.urgent.length})
            </h4>
          </div>
          <div className="space-y-1.5">
            {alerts.urgent.slice(0, compact ? 3 : undefined).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-red-800 font-medium">{item.name}</span>
                <span className="text-red-600 text-xs">
                  {item.daysRemaining <= 0 ? '❌ Expired' : `${item.daysRemaining}d left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Soon items */}
      {alerts.soon.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <h4 className="text-sm font-bold text-amber-800">
              Use Soon ({alerts.soon.length})
            </h4>
          </div>
          <div className="space-y-1.5">
            {alerts.soon.slice(0, compact ? 3 : undefined).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-amber-800 font-medium">{item.name}</span>
                <span className="text-amber-600 text-xs">{item.daysRemaining}d left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
