import { useState, useEffect } from 'react';
import { UtensilsCrossed, Loader2, Sparkles, ChevronRight } from 'lucide-react';
import { useFridge } from '../context/FridgeContext';
import RecipeCard from '../components/RecipeCard';
import api from '../api/axios';

export default function Recipes() {
  const { inventory, fetchInventory } = useFridge();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [customItems, setCustomItems] = useState('');
  const [useInventory, setUseInventory] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleSuggest = async () => {
    setLoading(true);
    try {
      let items;
      if (useInventory && inventory.length > 0) {
        items = inventory.map((i) => i.name);
      } else if (customItems.trim()) {
        items = customItems.split(',').map((s) => s.trim()).filter(Boolean);
      } else {
        return;
      }

      const res = await api.post('/api/recipe/suggest', { items });
      setRecipes(res.data.recipes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecipe = async (saveData) => {
    await api.post('/api/saves', saveData);
  };

  const hasItems = (useInventory && inventory.length > 0) || customItems.trim();

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <UtensilsCrossed className="w-6 h-6 text-accent-500" />
            Recipe Suggestions
          </h1>
          <p className="text-gray-500 mt-1">
            Get AI-powered recipe ideas based on your ingredients
          </p>
        </div>

        {/* Source selector */}
        <div className="card p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-stretch gap-3 mb-4">
            <button
              onClick={() => setUseInventory(true)}
              className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                useInventory
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-semibold text-gray-800">Use my fridge items</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {inventory.length > 0
                  ? `${inventory.length} items in your fridge`
                  : 'No items — scan your fridge first'}
              </p>
            </button>
            <button
              onClick={() => setUseInventory(false)}
              className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                !useInventory
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-semibold text-gray-800">Enter ingredients manually</p>
              <p className="text-xs text-gray-500 mt-0.5">Type ingredients separated by commas</p>
            </button>
          </div>

          {!useInventory && (
            <input
              type="text"
              value={customItems}
              onChange={(e) => setCustomItems(e.target.value)}
              placeholder="e.g., chicken, rice, garlic, bell pepper, soy sauce"
              className="input-field mb-4"
            />
          )}

          {useInventory && inventory.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {inventory.slice(0, 15).map((item, i) => (
                <span key={i} className="badge bg-primary-100 text-primary-700">{item.name}</span>
              ))}
              {inventory.length > 15 && (
                <span className="badge bg-gray-100 text-gray-500">+{inventory.length - 15} more</span>
              )}
            </div>
          )}

          <button
            onClick={handleSuggest}
            disabled={loading || !hasItems}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating recipes...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Suggest Recipes
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {recipes.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-gray-900">
              🍽️ {recipes.length} Recipe Ideas
            </h2>
            {recipes.map((recipe, i) => (
              <RecipeCard key={i} recipe={recipe} onSave={handleSaveRecipe} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && recipes.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <UtensilsCrossed className="w-16 h-16 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No recipes yet</p>
            <p className="text-sm mt-1">Select your ingredients and click "Suggest Recipes" to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
