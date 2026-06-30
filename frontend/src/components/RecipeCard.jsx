import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock, ChefHat, Users, Bookmark, ChevronDown, ChevronUp,
  Check, ShoppingCart, Play
} from 'lucide-react';
import NutritionPanel from './NutritionPanel';
import RecipeChat from './RecipeChat';
import VideoSection from './VideoSection';
import api from '../api/axios';

const difficultyColors = {
  easy: 'badge-easy',
  medium: 'badge-medium',
  hard: 'badge-hard',
};

export default function RecipeCard({ recipe, onSave }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);
  const [showVideos, setShowVideos] = useState(false);
  const [nutrition, setNutrition] = useState(null);
  const [loadingNutrition, setLoadingNutrition] = useState(false);
  const [saved, setSaved] = useState(false);

  const userHas = recipe.ingredients?.filter((i) => i.userHas) || [];
  const needToBuy = recipe.ingredients?.filter((i) => !i.userHas) || [];

  const handleSave = async () => {
    try {
      await onSave?.({
        title: recipe.title,
        type: 'recipe',
        content: JSON.stringify(recipe),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGetNutrition = async () => {
    if (nutrition) {
      setShowNutrition(!showNutrition);
      return;
    }
    setLoadingNutrition(true);
    try {
      const res = await api.post('/api/recipe/nutrition', {
        recipeTitle: recipe.title,
        ingredients: recipe.ingredients,
      });
      setNutrition(res.data.nutrition);
      setShowNutrition(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingNutrition(false);
    }
  };

  const handleStartCooking = () => {
    navigate(`/cook/${encodeURIComponent(recipe.title)}`, {
      state: { recipe },
    });
  };

  return (
    <div className="card overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900">{recipe.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{recipe.description}</p>
          </div>
          <span className={`badge ${difficultyColors[recipe.difficulty] || 'badge-medium'} flex-shrink-0`}>
            {recipe.difficulty}
          </span>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary-500" />
            Prep: {recipe.prepTime}
          </span>
          <span className="flex items-center gap-1.5">
            <ChefHat className="w-4 h-4 text-accent-500" />
            Cook: {recipe.cookTime}
          </span>
          {recipe.servings && (
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-blue-500" />
              {recipe.servings} servings
            </span>
          )}
        </div>

        {/* Ingredient summary */}
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-1.5 text-sm">
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-green-700 font-medium">{userHas.length} items you have</span>
          </div>
          {needToBuy.length > 0 && (
            <div className="flex items-center gap-1.5 text-sm">
              <ShoppingCart className="w-4 h-4 text-amber-500" />
              <span className="text-amber-700 font-medium">{needToBuy.length} to buy</span>
            </div>
          )}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm text-primary-600 font-medium mt-3 hover:text-primary-700"
        >
          {expanded ? 'Hide details' : 'Show ingredients & steps'}
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="mt-4 space-y-4 animate-slide-down">
            {/* Ingredients */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Ingredients</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {recipe.ingredients?.map((ing, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-2 text-sm py-1 px-2 rounded-lg ${
                      ing.userHas ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {ing.userHas ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                    <span>{ing.amount} {ing.unit} {ing.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Steps */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Steps</h4>
              <ol className="space-y-2">
                {recipe.steps?.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-gray-600 pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="px-6 pb-4 flex flex-wrap items-center gap-2">
        <button onClick={handleStartCooking} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Play className="w-4 h-4" />
          Start Cooking
        </button>
        <button
          onClick={handleSave}
          className={`btn-secondary flex items-center gap-2 text-sm py-2 px-4 ${saved ? 'bg-green-50 border-green-200 text-green-700' : ''}`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          {saved ? 'Saved!' : 'Save'}
        </button>
        <button
          onClick={handleGetNutrition}
          disabled={loadingNutrition}
          className="btn-secondary text-sm py-2 px-4"
        >
          {loadingNutrition ? 'Loading...' : showNutrition ? 'Hide Nutrition' : 'Nutrition Info'}
        </button>
        <button
          onClick={() => setShowChat(!showChat)}
          className="btn-secondary text-sm py-2 px-4"
        >
          {showChat ? 'Hide Chat' : 'Ask About Recipe'}
        </button>
        <button
          onClick={() => setShowVideos(!showVideos)}
          className="btn-secondary text-sm py-2 px-4"
        >
          {showVideos ? 'Hide Videos' : '📺 Watch Videos'}
        </button>
      </div>

      {/* Nutrition Panel */}
      {showNutrition && nutrition && (
        <div className="px-6 pb-4">
          <NutritionPanel nutrition={nutrition} />
        </div>
      )}

      {/* Video Section */}
      {showVideos && (
        <div className="px-6 pb-4">
          <VideoSection recipeTitle={recipe.title} />
        </div>
      )}

      {/* Chat */}
      {showChat && (
        <div className="border-t border-gray-100 p-6">
          <RecipeChat recipeTitle={recipe.title} onSave={onSave} />
        </div>
      )}
    </div>
  );
}
