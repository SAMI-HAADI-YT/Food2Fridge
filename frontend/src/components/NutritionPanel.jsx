export default function NutritionPanel({ nutrition }) {
  if (!nutrition) return null;

  const bars = [
    { label: 'Calories', value: nutrition.calories, max: 800, unit: 'kcal', color: 'bg-red-400' },
    { label: 'Protein', value: parseInt(nutrition.protein), max: 60, unit: 'g', color: 'bg-blue-400' },
    { label: 'Carbs', value: parseInt(nutrition.carbs), max: 100, unit: 'g', color: 'bg-yellow-400' },
    { label: 'Fat', value: parseInt(nutrition.fat), max: 50, unit: 'g', color: 'bg-purple-400' },
    { label: 'Fiber', value: parseInt(nutrition.fiber), max: 30, unit: 'g', color: 'bg-green-400' },
    { label: 'Sugar', value: parseInt(nutrition.sugar), max: 40, unit: 'g', color: 'bg-pink-400' },
  ];

  return (
    <div className="bg-gray-50 rounded-xl p-4 animate-slide-down">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Nutrition per Serving</h4>
      <div className="space-y-2.5">
        {bars.map((bar) => {
          const percent = Math.min((bar.value / bar.max) * 100, 100);
          return (
            <div key={bar.label} className="flex items-center gap-3">
              <span className="text-xs font-medium text-gray-500 w-16">{bar.label}</span>
              <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${bar.color} rounded-full transition-all duration-700 ease-out`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="text-xs font-bold text-gray-700 w-16 text-right">
                {bar.value}{bar.unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
