import { useEffect } from 'react';
import { useFridge } from '../context/FridgeContext';
import { ScanLine, Sparkles } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import InventoryGrid from '../components/InventoryGrid';

export default function ScanFridge() {
  const { inventory, scanResults, scanning, fetchInventory, scanFridge, removeItem } = useFridge();

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleScan = async (base64Images) => {
    try {
      await scanFridge(base64Images);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ScanLine className="w-6 h-6 text-primary-500" />
            Scan Your Fridge
          </h1>
          <p className="text-gray-500 mt-1">
            Take up to 4 photos of your fridge and our AI will identify all the ingredients
          </p>
        </div>

        {/* Upload section */}
        <div className="card p-6 mb-8">
          <ImageUploader
            onAnalyze={handleScan}
            maxImages={4}
            loading={scanning}
            label="Analyze with AI"
          />
        </div>

        {/* Scan results */}
        {scanResults && (
          <div className="card p-6 mb-8 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-900">
                Just Detected — {scanResults.length} items
              </h2>
            </div>
            <InventoryGrid items={scanResults} showRemove={false} />
          </div>
        )}

        {/* Full inventory */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Full Inventory ({inventory.length} items)
          </h2>
          <InventoryGrid items={inventory} onRemove={removeItem} />
        </div>
      </div>
    </div>
  );
}
