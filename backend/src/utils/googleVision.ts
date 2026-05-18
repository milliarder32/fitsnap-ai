const FOOD_DEFAULTS: Record<string, { calories: number; protein: number; carbs: number; fat: number }> = {
  apple: { calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  banana: { calories: 105, protein: 1.3, carbs: 27, fat: 0.3 },
  salad: { calories: 150, protein: 3, carbs: 10, fat: 10 },
  pizza: { calories: 285, protein: 12, carbs: 36, fat: 10 },
  burger: { calories: 354, protein: 17, carbs: 29, fat: 20 },
  sushi: { calories: 200, protein: 10, carbs: 30, fat: 5 },
  sandwich: { calories: 250, protein: 12, carbs: 30, fat: 10 },
  chicken: { calories: 239, protein: 27, carbs: 0, fat: 14 },
  steak: { calories: 679, protein: 62, carbs: 0, fat: 48 },
  pasta: { calories: 221, protein: 8, carbs: 31, fat: 3.5 },
  oatmeal: { calories: 158, protein: 6, carbs: 27, fat: 3.2 },
  yogurt: { calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  soup: { calories: 75, protein: 3, carbs: 10, fat: 2 },
  cereal: { calories: 120, protein: 3, carbs: 24, fat: 1.5 },
  cheese: { calories: 113, protein: 7, carbs: 1, fat: 9 },
  fish: { calories: 206, protein: 22, carbs: 0, fat: 12 },
  fruit: { calories: 80, protein: 1, carbs: 20, fat: 0.4 },
  vegetables: { calories: 50, protein: 2, carbs: 10, fat: 0.2 },
  egg: { calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  eggs: { calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  omelet: { calories: 154, protein: 11, carbs: 2, fat: 11 },
  omelette: { calories: 154, protein: 11, carbs: 2, fat: 11 },
  'fried egg': { calories: 90, protein: 6.7, carbs: 0.4, fat: 6.7 },
  'scrambled egg': { calories: 160, protein: 12, carbs: 1.5, fat: 12 },
};

export interface FoodAnalysis {
  foods: Array<{ name: string; calories: number; protein: number; carbs: number; fat: number; confidence: number }>;
  totalCalories: number;
  confidence: number;
}

function normalizeLabel(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function getFoodData(label: string) {
  const normalized = normalizeLabel(label);
  const keys = Object.keys(FOOD_DEFAULTS);
  for (const key of keys) {
    if (normalized.includes(key)) {
      return FOOD_DEFAULTS[key];
    }
  }
  return { calories: 180, protein: 8, carbs: 25, fat: 8 };
}

export async function analyzeFoodWithGoogleVision(imageBase64: string): Promise<FoodAnalysis | null> {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) return null;

  try {
    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requests: [
            {
              image: { content: imageBase64 },
              features: [
                { type: 'LABEL_DETECTION', maxResults: 10 },
                { type: 'WEB_DETECTION', maxResults: 5 }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();
    const annotations = data?.responses?.[0]?.labelAnnotations;
    if (!Array.isArray(annotations) || annotations.length === 0) {
      return null;
    }

    const foods = annotations
      .filter((item: any) => typeof item.description === 'string')
      .slice(0, 3)
      .map((item: any) => {
        const foodData = getFoodData(item.description);
        return {
          name: item.description,
          calories: foodData.calories,
          protein: foodData.protein,
          carbs: foodData.carbs,
          fat: foodData.fat,
          confidence: Number(item.score || 0)
        };
      });

    const totalCalories = foods.reduce((sum, item) => sum + item.calories, 0);
    const confidence = foods.reduce((sum, item) => sum + item.confidence, 0) / Math.max(foods.length, 1);

    return { foods, totalCalories, confidence };
  } catch (error) {
    console.error('Google Vision error:', error);
    return null;
  }
}
