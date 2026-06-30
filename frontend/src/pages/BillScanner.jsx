import { useState, useRef } from 'react';
import { Receipt, Upload, Loader2, Clock, Sparkles } from 'lucide-react';
import api from '../api/axios';

export default function BillScanner() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const fileRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setImage(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (!image) return;
    setScanning(true);
    try {
      const res = await api.post('/api/bill/scan', { image });
      setResults(res.data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/api/bill/history');
      setHistory(res.data);
      setShowHistory(true);
    } catch (err) {
      console.error(err);
    }
  };

  const clearScan = () => {
    setImage(null);
    setPreview(null);
    setResults(null);
  };

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Receipt className="w-6 h-6 text-purple-500" />
              Bill Scanner
            </h1>
            <p className="text-gray-500 mt-1">
              Scan your grocery receipts to auto-track purchases and expiry dates
            </p>
          </div>
          <button onClick={fetchHistory} className="btn-secondary text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" />
            History
          </button>
        </div>

        {/* Upload section */}
        <div className="card p-6 mb-8">
          {!preview ? (
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50/30 transition-all"
            >
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-8 h-8 text-purple-500" />
              </div>
              <p className="font-semibold text-gray-700">Upload receipt photo</p>
              <p className="text-sm text-gray-400 mt-1">Supports JPG, PNG, WebP</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative max-w-sm mx-auto rounded-xl overflow-hidden border border-gray-200">
                <img src={preview} alt="Receipt" className="w-full" />
              </div>
              <div className="flex items-center justify-center gap-3">
                <button onClick={handleScan} disabled={scanning} className="btn-primary flex items-center gap-2">
                  {scanning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Extracting items...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Extract Items with AI
                    </>
                  )}
                </button>
                <button onClick={clearScan} className="btn-secondary">
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {results && (
          <div className="card p-6 mb-8 animate-slide-up">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Extracted {results.length} Items
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Item</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Qty</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Unit</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Storage</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Shelf Life</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((item, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-2.5 px-3 font-medium text-gray-800">{item.name}</td>
                      <td className="py-2.5 px-3 text-gray-600">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-gray-600">{item.unit}</td>
                      <td className="py-2.5 px-3">
                        <span className="badge bg-gray-100 text-gray-600">{item.storageLocation}</span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-600">{item.estimatedShelfLifeDays} days</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* History */}
        {showHistory && history.length > 0 && (
          <div className="card p-6 animate-slide-up">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Purchase History</h2>
            <div className="space-y-4">
              {history.map((bill) => (
                <div key={bill._id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {new Date(bill.scannedAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </span>
                    <span className="text-xs text-gray-400">{bill.items.length} items</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bill.items.map((item, i) => (
                      <span key={i} className="badge bg-gray-100 text-gray-600">
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
