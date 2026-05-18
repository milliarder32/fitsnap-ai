import React from 'react';

const FoodAnalysis: React.FC<any> = ({ image, analysis, onSave, onRetry }) => {
  const first = analysis.foods?.[0];

  const handleSave = () => {
    const payload = {
      foodName: first?.name || 'Unknown',
      calories: first?.calories || analysis.totalCalories || 0,
      protein: first?.protein || 0,
      carbs: first?.carbs || 0,
      fat: first?.fat || 0,
      confidence: first?.confidence || analysis.confidence || 0
    };
    onSave(payload);
  };

  return (
    <div className="space-y-4">
      <img src={image} alt="food" className="w-full h-56 object-cover rounded-xl" />
      <div className="card">
        <h3 className="font-semibold">Detected items</h3>
        <ul className="mt-2">
          {analysis.foods.map((f: any, i: number) => (
            <li key={i} className="py-2 border-b last:border-b-0">{f.name} — {f.calories} kcal</li>
          ))}
        </ul>
      </div>

      <div className="flex gap-2">
        <button className="btn-primary" onClick={handleSave}>Save</button>
        <button className="btn-primary" onClick={onRetry}>Retry</button>
      </div>
    </div>
  );
};

export default FoodAnalysis;
