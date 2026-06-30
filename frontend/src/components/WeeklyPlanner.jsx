import { useState } from 'react';
import { Calendar, RefreshCw, Loader2, ChefHat, ArrowLeftRight } from 'lucide-react';
import api from '../api/axios';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function WeeklyPlanner({ inventoryItems = [] }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [swapLoading, setSwapLoading] = useState(null);

  const generatePlan = async () => {
    if (inventoryItems.length === 0) return;
    setLoading(true);
    try {
      const items = inventoryItems.map((i) => i.name);
      const res = await api.post('/api/recipe/suggest', { items });
      const recipes = res.data.recipes || [];

      // Distribute recipes across 7 days (cycle if < 7)
      const weekPlan = DAYS.map((day, i) => ({
        day,
        recipe: recipes[i % recipes.length] || null,
      }));
      setPlan(weekPlan);
    } catch (err) {
      console.error('Failed to generate weekly plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const swapDay = async (dayIndex) => {
    setSwapLoading(dayIndex);
    try {
      const items = inventoryItems.map((i) => i.name);
      const res = await api.post('/api/recipe/suggest', { items });
      const recipes = res.data.recipes || [];
      if (recipes.length > 0) {
        const randomRecipe = recipes[Math.floor(Math.random() * recipes.length)];
        setPlan((prev) =>
          prev.map((p, i) => (i === dayIndex ? { ...p, recipe: randomRecipe } : p))
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSwapLoading(null);
    }
  };

  if (!plan) {
    return (
      <div className="card p-6 text-center">
        <Calendar className="w-12 h-12 text-primary-300 mx-auto mb-3" />
        <h3 className="font-bold text-gray-800 mb-1">Weekly Meal Planner</h3>
        <p className="text-sm text-gray-500 mb-4">
          {inventoryItems.length > 0
            ? 'Generate a 7-day meal plan based on your inventory'
            : 'Scan your fridge first to generate a meal plan'}
        </p>
        <button
          onClick={generatePlan}
          disabled={loading || inventoryItems.length === 0}
          className="btn-primary flex items-center gap-2 mx-auto"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Planning...
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4" />
              Plan My Week
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-between">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Weekly Meal Plan
        </h3>
        <button
          onClick={generatePlan}
          disabled={loading}
          className="text-white/80 hover:text-white transition-colors"
          title="Regenerate plan"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      <div className="divide-y divide-gray-100">
        {plan.map((dayPlan, i) => (
          <div key={dayPlan.day} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
            <div className="w-20 flex-shrink-0">
              <span className="text-sm font-bold text-gray-700">{dayPlan.day.slice(0, 3)}</span>
            </div>
            <div className="flex-1 min-w-0">
              {dayPlan.recipe ? (
                <div>
                  <p className="font-medium text-gray-800 text-sm truncate">{dayPlan.recipe.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                    <span>{dayPlan.recipe.prepTime}</span>
                    <span>•</span>
                    <span className={`badge text-[10px] ${
                      dayPlan.recipe.difficulty === 'easy' ? 'badge-easy' :
                      dayPlan.recipe.difficulty === 'hard' ? 'badge-hard' : 'badge-medium'
                    }`}>
                      {dayPlan.recipe.difficulty}
                    </span>
                  </p>
                </div>
              ) : (
                <span className="text-sm text-gray-400">No recipe assigned</span>
              )}
            </div>
            <button
              onClick={() => swapDay(i)}
              disabled={swapLoading === i}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-primary-600 transition-all"
              title="Swap recipe"
            >
              {swapLoading === i ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowLeftRight className="w-4 h-4" />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
